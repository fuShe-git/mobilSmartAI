from __future__ import annotations

import logging

from app.prompts.app_resolver import APP_RESOLVER_SYSTEM, build_app_resolver_prompt
from app.schemas import InstalledAppSchema, ResolveAppResponse
from app.services.llm_client import LLMClient, LLMError

logger = logging.getLogger(__name__)


class AppResolver:
    """根据用户目标与已安装列表，让 LLM 选择目标应用。"""

    def __init__(self, llm: LLMClient) -> None:
        self.llm = llm

    async def resolve(
        self,
        goal: str,
        installed_apps: list[InstalledAppSchema],
    ) -> ResolveAppResponse:
        if not installed_apps:
            return ResolveAppResponse(message="未读取到已安装应用列表")

        payload = [
            {"packageName": app.package_name, "label": app.label}
            for app in installed_apps
        ]
        try:
            raw = await self.llm.chat_json(
                APP_RESOLVER_SYSTEM,
                build_app_resolver_prompt(goal, payload),
                max_tokens=600,
            )
        except LLMError as exc:
            logger.warning("目标应用解析失败: %s", exc)
            return ResolveAppResponse(message=f"应用分析失败：{exc}")

        package = str(raw.get("appPackage") or "").strip()
        label = str(raw.get("appLabel") or "").strip()
        message = str(raw.get("message") or "").strip()
        mode = str(raw.get("mode") or "open_only").strip()
        if mode not in {"open_only", "open_and_guide"}:
            mode = "open_only"

        logger.info(
            "已判断需要打开的软件: %s (包名: %s, 模式: %s)",
            label or package or "未知",
            package or "未提供",
            mode,
        )

        if not package:
            return ResolveAppResponse(
                app_label=label,
                mode=mode,
                message=message or "未找到可完成该目标的应用，请先安装",
            )

        allowed = {app.package_name for app in installed_apps}
        if package not in allowed:
            return ResolveAppResponse(
                app_label=label,
                mode=mode,
                message="分析结果不在已安装应用列表中，请重新尝试",
            )

        if not label:
            label = next(
                (app.label for app in installed_apps if app.package_name == package),
                package,
            )

        return ResolveAppResponse(
            app_package=package,
            app_label=label,
            mode=mode,
            message=message,
        )
