from __future__ import annotations

import json
import logging
import re

from app.config import Settings
from app.prompts.planner import build_planner_prompt, PLANNER_SYSTEM
from app.schemas import MatchHints, Plan, PlanStep, SceneKnowledge
from app.services.llm_client import LLMClient, LLMError

logger = logging.getLogger(__name__)


class Planner:
    def __init__(self, llm: LLMClient, settings: Settings) -> None:
        self.llm = llm
        self.settings = settings

    async def generate(
        self,
        goal: str,
        scene: SceneKnowledge,
        locale: str = "zh-CN",
        extra_note: str = "",
    ) -> Plan:
        try:
            raw = await self.llm.chat_json(
                PLANNER_SYSTEM,
                build_planner_prompt(goal, scene, extra_note, locale),
                max_tokens=2000,
            )
            plan = self._parse_plan(raw)
            if plan.steps:
                return plan
            logger.warning("LLM 生成空步骤，使用兜底方案")
        except LLMError as exc:
            logger.warning("方案生成失败，使用场景兜底方案: %s", exc)
        return self._fallback(scene)

    @staticmethod
    def _parse_plan(raw: dict) -> Plan:
        steps: list[PlanStep] = []
        for index, item in enumerate(raw.get("steps") or []):
            if not isinstance(item, dict):
                continue
            title = str(item.get("title") or "").strip()
            if not title:
                continue
            hints = item.get("match") or {}
            match = MatchHints(
                texts=[str(x) for x in (hints.get("texts") or [])][:8],
                contains=[str(x) for x in (hints.get("contains") or [])][:8],
                desc=[str(x) for x in (hints.get("desc") or [])][:8],
                view_ids=[str(x) for x in (hints.get("viewIds") or hints.get("view_ids") or [])][:5],
            )
            steps.append(
                PlanStep(
                    id=str(item.get("id") or f"s{index + 1}"),
                    title=title[:24],
                    detail=str(item.get("detail") or "")[:200],
                    match=match,
                    done_when=[str(x) for x in (item.get("doneWhen") or item.get("done_when") or [])][:8],
                )
            )
            if len(steps) >= 8:
                break
        slots = raw.get("slots") if isinstance(raw.get("slots"), dict) else {}
        return Plan(
            steps=steps,
            slots={str(k): str(v) for k, v in slots.items()},
            summary=str(raw.get("summary") or "")[:200],
        )

    @staticmethod
    def extract_slots(goal: str, scene: SceneKnowledge) -> dict[str, str]:
        """从用户需求中正则抽取参数，作为 LLM 抽取的兜底。"""
        slots: dict[str, str] = {}
        for slot in scene.slots:
            if not slot.pattern:
                continue
            try:
                found = re.search(slot.pattern, goal)
            except re.error:
                continue
            if found:
                slots[slot.key] = found.group(0)
        return slots

    @staticmethod
    def _fallback(scene: SceneKnowledge) -> Plan:
        steps: list[PlanStep] = []
        for index, item in enumerate(scene.fallback_plan or []):
            if not isinstance(item, dict):
                continue
            hints = item.get("match") or {}
            steps.append(
                PlanStep(
                    id=str(item.get("id") or f"s{index + 1}"),
                    title=str(item.get("title") or "下一步")[:24],
                    detail=str(item.get("detail") or "")[:200],
                    match=MatchHints(
                        texts=[str(x) for x in (hints.get("texts") or [])],
                        contains=[str(x) for x in (hints.get("contains") or [])],
                        desc=[str(x) for x in (hints.get("desc") or [])],
                        view_ids=[str(x) for x in (hints.get("viewIds") or [])],
                    ),
                )
            )
        return Plan(steps=steps[:8], summary=f"使用本地兜底方案：{scene.name}")

    @staticmethod
    def compact_plan(plan: Plan) -> str:
        return json.dumps(plan.model_dump(by_alias=True), ensure_ascii=False)
