from __future__ import annotations

from fastapi import APIRouter, Request

router = APIRouter()


@router.get("/health")
async def health(request: Request) -> dict:
    settings = request.app.state.settings
    scenes = request.app.state.scenes
    return {
        "ok": True,
        "model": settings.llm_model,
        "llmConfigured": settings.llm_configured,
        "sceneCount": len(scenes.list_all()),
        "version": "0.1.0",
    }
