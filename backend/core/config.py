from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    horizon_env: Literal["development", "production", "test"] = Field(
        default="development", alias="HORIZON_ENV"
    )
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")
    allowed_origins_raw: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        alias="ALLOWED_ORIGINS",
    )
    rate_limit_per_minute: int = Field(default=60, ge=1, alias="RATE_LIMIT_PER_MINUTE")
    request_timeout_seconds: float = Field(default=4.0, ge=0.5, alias="REQUEST_TIMEOUT_SECONDS")
    similarity_provider: Literal["rule"] = Field(
        default="rule", alias="SIMILARITY_PROVIDER"
    )

    @property
    def allowed_origins(self) -> list[str]:
        return [item.strip() for item in self.allowed_origins_raw.split(",") if item.strip()]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
