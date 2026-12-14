from __future__ import annotations

import json
import logging
import re

import httpx

from app.config import Settings

logger = logging.getLogger(__name__)


class LLMError(RuntimeError):
    """统一的大模型调用异常，隐藏底层实现细节。"""


class LLMClient:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    async def chat_json(self, system: str, user: str, max_tokens: int = 1600) -> dict:
        if not self.settings.llm_configured:
            raise LLMError("服务端尚未配置 LLM_BASE_URL / LLM_API_KEY，请检查 .env")

        url = self.settings.llm_base_url.rstrip("/") + "/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.settings.llm_api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.settings.llm_model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.2,
            "max_tokens": max_tokens,
        }

        last_error: Exception | None = None
        for attempt in range(self.settings.llm_max_retries + 1):
            # 部分 OpenAI 兼容服务不支持 response_format，重试时自动去掉
            attempt_payload = dict(payload)
            if attempt > 0:
                attempt_payload.pop("response_format", None)
            try:
                async with httpx.AsyncClient(
                    timeout=httpx.Timeout(self.settings.llm_timeout_seconds)
                ) as client:
                    response = await client.post(url, headers=headers, json=attempt_payload)
                response.raise_for_status()
                content = response.json()["choices"][0]["message"].get("content") or ""
                return self._parse_json(content)
            except Exception as exc:  # noqa: BLE001 - 统一归一化为 LLMError
                last_error = exc
                logger.warning("LLM 调用失败 (attempt %s/%s): %s", attempt + 1, self.settings.llm_max_retries + 1, exc)

        raise LLMError(f"大模型调用失败：{last_error}")

    @staticmethod
    def _parse_json(raw: str) -> dict:
        text = raw.strip()
        fenced = re.search(r"```(?:json)?\s*(.+?)\s*```", text, re.DOTALL)
        if fenced:
            text = fenced.group(1).strip()
        try:
            data = json.loads(text)
        except json.JSONDecodeError as exc:
            raise LLMError(f"大模型返回的不是合法 JSON：{exc}") from exc
        if not isinstance(data, dict):
            raise LLMError("大模型返回的 JSON 根节点不是对象")
        return data
