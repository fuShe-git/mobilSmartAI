from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request

from app.schemas import SceneKnowledge

router = APIRouter(prefix="/scenes")


@router.get("")
async def list_scenes(request: Request) -> dict:
    scenes = request.app.state.scenes
    return {"scenes": [item.model_dump(by_alias=True) for item in scenes.list_summaries()]}


@router.get("/{scene_id}", response_model=SceneKnowledge)
async def get_scene(scene_id: str, request: Request) -> SceneKnowledge:
    scene = request.app.state.scenes.get(scene_id)
    if scene is None:
        raise HTTPException(status_code=404, detail="场景不存在")
    return scene
