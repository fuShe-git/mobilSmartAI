from __future__ import annotations

import hashlib
import logging
import time

from app.config import Settings
from app.prompts.decider import DECIDER_SYSTEM, build_decider_prompt
from app.schemas import (
    HintPayload,
    MatchHints,
    PlanStep,
    PlanView,
    Progress,
    ScreenSnapshot,
    UiElement,
)
from app.services.llm_client import LLMClient, LLMError
from app.services.matcher import find_best_node
from app.services.planner import Planner
from app.services.session_store import Session

logger = logging.getLogger(__name__)

VALID_STATUS = {"guiding", "done", "blocked"}
DIRECTION_WORDS = ("右上", "左上", "右下", "左下", "顶部", "底部", "上方", "下方", "左边", "右边", "左上角", "右上角", "左下角", "右下角")


class Decider:
    """实时决策：本地匹配优先，置信度不足时升级 LLM，界面卡住时重新规划。"""

    def __init__(self, llm: LLMClient, planner: Planner, settings: Settings) -> None:
        self.llm = llm
        self.planner = planner
        self.settings = settings

    async def decide(self, session: Session, snapshot: ScreenSnapshot) -> HintPayload:
        signature = self._signature(snapshot)
        session.stagnant_count = session.stagnant_count + 1 if signature == session.snapshot_signature else 0
        session.snapshot_signature = signature

        plan = session.plan
        if not plan.steps:
            return self._hint(session, snapshot, "方案为空，请重新输入需求", None, "text_only", "blocked")

        # 目标应用未在前台：先指引打开目标 App（线索来自场景知识，而非写死坐标）
        target_pkg = session.scene.app_package
        if target_pkg and snapshot.pkg and snapshot.pkg != target_pkg:
            app_label = session.scene.app_label or target_pkg
            match = find_best_node(snapshot.nodes, MatchHints(contains=[app_label]))
            node_id = match.node_id if match.score >= self.settings.local_match_min_score else None
            return self._hint(
                session,
                snapshot,
                f"请先打开「{app_label}」，点击桌面或应用列表中的图标",
                node_id,
                "local_match" if node_id else "text_only",
            )

        self._advance_completed_steps(session, snapshot)

        if session.step_index >= len(plan.steps):
            return self._hint(session, snapshot, "操作已完成，可以停止指引了", None, "local_match", "done")

        if (
            session.stagnant_count >= 4
            and time.time() - session.last_replan_at > 60
            and session.status == "running"
        ):
            await self._replan(session, snapshot)

        if session.step_index >= len(plan.steps):
            return self._hint(session, snapshot, "操作已完成，可以停止指引了", None, "replanned", "done")

        step = plan.steps[session.step_index]
        match = find_best_node(snapshot.nodes, step.match)
        if match.node_id and match.score >= self.settings.local_match_min_score:
            node = next((n for n in snapshot.nodes if n.i == match.node_id), None)
            tip = self._safe_tip(step.detail or step.title, node, plan.slots)
            return self._hint(session, snapshot, tip, match.node_id, "local_match")

        return await self._llm_decide(session, snapshot, step)

    async def _llm_decide(
        self, session: Session, snapshot: ScreenSnapshot, step: PlanStep
    ) -> HintPayload:
        try:
            data = await self.llm.chat_json(
                DECIDER_SYSTEM,
                build_decider_prompt(
                    session.goal,
                    session.plan,
                    session.step_index,
                    snapshot,
                    session.recent_tips,
                ),
                max_tokens=1200,
            )
        except LLMError as exc:
            logger.warning("实时决策失败，降级为纯文字提示: %s", exc)
            return self._hint(
                session,
                snapshot,
                self._fill_slots(step.detail or step.title, session.plan.slots),
                None,
                "text_only",
            )

        valid_ids = {node.i for node in snapshot.nodes}
        target = data.get("targetNodeId")
        target = target if isinstance(target, str) and target in valid_ids else None

        try:
            suggested_index = int(data.get("stepIndex", session.step_index))
        except (TypeError, ValueError):
            suggested_index = session.step_index
        session.step_index = max(0, min(suggested_index, len(session.plan.steps) - 1))

        status = data.get("status")
        status = status if isinstance(status, str) and status in VALID_STATUS else "guiding"

        tip = str(data.get("tip") or step.title).strip()[:80]
        tip = self._fill_slots(tip, session.plan.slots)

        patches = data.get("planPatch")
        if isinstance(patches, list) and patches:
            patched = Planner._parse_plan({"steps": patches}).steps
            if patched:
                session.plan.steps = patched[:8]
                session.step_index = min(session.step_index, len(patched) - 1)

        return self._hint(session, snapshot, tip, target, "llm_fallback", status)

    async def _replan(self, session: Session, snapshot: ScreenSnapshot) -> None:
        logger.info("界面长时间未推进，触发重新规划 session=%s", session.id)
        compact = snapshot.model_dump(by_alias=True, exclude_none=True)
        note = (
            "上一次方案在当前界面无法推进，界面连续未变化。"
            f"当前真实界面：{compact}。请以当前界面为准重新规划，不要照搬旧方案。"
        )
        new_plan = await self.planner.generate(
            session.goal, session.scene, extra_note=note, locale="zh-CN"
        )
        if new_plan.steps:
            session.plan = new_plan
            session.step_index = 0
            session.last_replan_at = time.time()
            session.stagnant_count = 0

    @staticmethod
    def _advance_completed_steps(session: Session, snapshot: ScreenSnapshot) -> None:
        all_text = " ".join(node.t for node in snapshot.nodes if node.t)
        for _ in range(2):
            if session.step_index >= len(session.plan.steps):
                break
            done_when = session.plan.steps[session.step_index].done_when
            if not done_when or not any(token and token in all_text for token in done_when):
                break
            session.step_index += 1

    @staticmethod
    def _signature(snapshot: ScreenSnapshot) -> str:
        parts = [snapshot.pkg, snapshot.activity]
        parts.extend(f"{node.i}:{node.t[:12]}" for node in snapshot.nodes[:60])
        return hashlib.md5("|".join(parts).encode("utf-8")).hexdigest()

    @classmethod
    def _safe_tip(cls, detail: str, node: UiElement | None, slots: dict[str, str]) -> str:
        """方案里若残留了固定方位描述，改为按真实控件文字指引。"""
        tip = cls._fill_slots(detail, slots)
        if not any(word in tip for word in DIRECTION_WORDS) or node is None:
            return tip
        label = (node.t or node.ds or "该控件").strip()[:20]
        result = f"点击当前界面上的「{label}」"
        values = [value for value in slots.values() if value]
        if values:
            result += "，输入 " + "、".join(values)
        return result

    @staticmethod
    def _fill_slots(text: str, slots: dict[str, str]) -> str:
        for key, value in slots.items():
            if value:
                text = text.replace("{" + key + "}", value)
        return text

    def _hint(
        self,
        session: Session,
        snapshot: ScreenSnapshot,
        tip: str,
        node_id: str | None,
        reason: str,
        status: str = "guiding",
    ) -> HintPayload:
        current = min(session.step_index, max(len(session.plan.steps) - 1, 0))
        step_title = session.plan.steps[current].title if session.plan.steps else ""
        bounds = None
        if node_id:
            for node in snapshot.nodes:
                if node.i == node_id:
                    bounds = node.b
                    break

        session.recent_tips.append(tip)
        session.recent_tips = session.recent_tips[-5:]

        return HintPayload(
            status=status,  # type: ignore[arg-type]
            step_index=current,
            step_title=step_title,
            tip=tip,
            target_node_id=node_id,
            target_bounds=bounds,
            progress=Progress(current=current + 1, total=len(session.plan.steps)),
            plan=[
                PlanView(id=step.id, title=step.title, done=index < current)
                for index, step in enumerate(session.plan.steps)
            ],
            reason=reason,  # type: ignore[arg-type]
            message="",
        )
