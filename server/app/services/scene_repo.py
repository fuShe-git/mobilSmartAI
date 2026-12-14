from __future__ import annotations

import json
import logging
from pathlib import Path

from pydantic import ValidationError

from app.schemas import SceneKnowledge, SceneSummary

logger = logging.getLogger(__name__)


class SceneRepository:
    """从目录加载场景知识。新增场景只需新增一个 JSON 文件。"""

    def __init__(self, directory: Path) -> None:
        self.directory = directory
        self._scenes: dict[str, SceneKnowledge] = {}

    def load(self) -> None:
        self._scenes.clear()
        self.directory.mkdir(parents=True, exist_ok=True)
        for path in sorted(self.directory.glob("*.json")):
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                scene = SceneKnowledge.model_validate(data)
                self._scenes[scene.id] = scene
                logger.info("已加载场景 %s (%s)", scene.id, path.name)
            except (OSError, json.JSONDecodeError, ValidationError) as exc:
                logger.error("场景配置加载失败 %s: %s", path.name, exc)

    def list_all(self) -> list[SceneKnowledge]:
        return list(self._scenes.values())

    def list_summaries(self) -> list[SceneSummary]:
        return [
            SceneSummary(
                id=s.id,
                name=s.name,
                description=s.description,
                intent_keywords=s.intent_keywords,
                app_package=s.app_package,
                app_label=s.app_label,
            )
            for s in self._scenes.values()
        ]

    def get(self, scene_id: str) -> SceneKnowledge | None:
        return self._scenes.get(scene_id)

    def resolve(self, goal: str, scene_id: str | None = None) -> SceneKnowledge:
        if scene_id and (scene := self._scenes.get(scene_id)):
            return scene

        best: SceneKnowledge | None = None
        best_score = 0
        for scene in self._scenes.values():
            score = sum(1 for keyword in scene.intent_keywords if keyword and keyword in goal)
            if score > best_score:
                best, best_score = scene, score
        if best is not None:
            return best
        generic = self._scenes.get("generic")
        if generic is not None:
            return generic
        return SceneKnowledge(id="generic", name="通用指引", knowledge="根据用户目标与当前界面逐步指引。")
