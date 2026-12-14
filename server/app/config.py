from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    llm_base_url: str = Field(default="", description="OpenAI-compatible base url")
    llm_api_key: str = Field(default="", description="API key, never exposed to client")
    llm_model: str = Field(default="mimo-v2-flash")
    llm_timeout_seconds: float = Field(default=15.0, gt=0)
    llm_max_retries: int = Field(default=1, ge=0)

    api_host: str = Field(default="0.0.0.0")
    api_port: int = Field(default=8000)

    local_match_min_score: float = Field(default=72.0)
    session_ttl_minutes: int = Field(default=30, gt=0)
    scene_data_dir: str = Field(default="./app/data/scenes")

    @property
    def llm_configured(self) -> bool:
        return bool(self.llm_base_url.strip() and self.llm_api_key.strip())

    @property
    def scene_dir(self) -> Path:
        path = Path(self.scene_data_dir)
        if not path.is_absolute():
            return Path(__file__).resolve().parent.parent / path
        return path


@lru_cache
def get_settings() -> Settings:
    return Settings()
