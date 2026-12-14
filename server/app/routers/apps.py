from __future__ import annotations

from fastapi import APIRouter, Request

from app.schemas import ResolveAppRequest, ResolveAppResponse

router = APIRouter(prefix="/apps")


@router.post("/resolve", response_model=ResolveAppResponse)
async def resolve_app(payload: ResolveAppRequest, request: Request) -> ResolveAppResponse:
    resolver = request.app.state.app_resolver
    return await resolver.resolve(payload.goal, payload.installed_apps)
