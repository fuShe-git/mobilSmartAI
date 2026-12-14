from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import apps, health, scenes, sessions
from app.services.llm_client import LLMClient
from app.services.app_resolver import AppResolver
from app.services.decider import Decider
from app.services.planner import Planner
from app.services.scene_repo import SceneRepository
from app.services.session_store import SessionStore

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="MobilSmartAI", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup() -> None:
    settings = get_settings()
    llm = LLMClient(settings)
    planner = Planner(llm, settings)
    scenes = SceneRepository(settings.scene_dir)
    scenes.load()

    app.state.settings = settings
    app.state.llm = llm
    app.state.app_resolver = AppResolver(llm)
    app.state.planner = planner
    app.state.scenes = scenes
    app.state.store = SessionStore(settings.session_ttl_minutes)
    app.state.decider = Decider(llm, planner, settings)

    logger.info("服务已启动，模型=%s，场景数=%d", settings.llm_model, len(scenes.list_all()))


@app.on_event("shutdown")
async def shutdown() -> None:
    logger.info("服务已停止")


app.include_router(health.router, tags=["health"])
app.include_router(apps.router, prefix="/api/v1", tags=["apps"])
app.include_router(sessions.router, prefix="/api/v1", tags=["sessions"])
app.include_router(scenes.router, prefix="/api/v1", tags=["scenes"])
