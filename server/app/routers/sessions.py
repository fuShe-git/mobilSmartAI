from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request

from app.services.planner import Planner
from app.schemas import (
    CreateSessionRequest,
    EndSessionResponse,
    HintPayload,
    ObserveRequest,
    PlanView,
    SessionResponse,
)

router = APIRouter(prefix="/sessions")


@router.post("", response_model=SessionResponse)
async def create_session(payload: CreateSessionRequest, request: Request) -> SessionResponse:
    scenes = request.app.state.scenes
    planner = request.app.state.planner
    store = request.app.state.store

    scene = scenes.resolve(payload.goal, payload.scene_id)
    updates: dict[str, str] = {}
    if payload.app_package:
        updates["app_package"] = payload.app_package
    if payload.app_label:
        updates["app_label"] = payload.app_label
    if updates:
        scene = scene.model_copy(update=updates)
    plan = await planner.generate(payload.goal, scene, payload.locale)
    plan.slots = {**Planner.extract_slots(payload.goal, scene), **plan.slots}
    session = store.create(payload.goal, scene, plan)

    return SessionResponse(
        session_id=session.id,
        scene_id=scene.id,
        status="running",
        plan=[PlanView(id=s.id, title=s.title) for s in plan.steps],
        slots=plan.slots,
        summary=plan.summary,
    )


@router.post("/{session_id}/observe", response_model=HintPayload)
async def observe(session_id: str, payload: ObserveRequest, request: Request) -> HintPayload:
    store = request.app.state.store
    decider = request.app.state.decider
    session = await store.get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="会话不存在或已过期")
    hint = await decider.decide(session, payload.snapshot)
    await store.touch(session)
    return hint


@router.post("/{session_id}/end", response_model=EndSessionResponse)
async def end_session(session_id: str, request: Request) -> EndSessionResponse:
    store = request.app.state.store
    session = await store.get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="会话不存在或已过期")
    session.status = "ended"
    await store.delete(session_id)
    return EndSessionResponse(session_id=session_id)
