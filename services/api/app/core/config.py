"""Minimal, explicit environment configuration (no provider keys are loaded)."""
from dataclasses import dataclass
from os import getenv


@dataclass(frozen=True)
class Settings:
    environment: str
    allowed_origins: list[str]


def get_settings() -> Settings:
    origins = getenv("NODICA_ALLOWED_ORIGINS", "http://localhost:5173")
    return Settings(
        environment=getenv("NODICA_ENV", "development"),
        allowed_origins=[origin.strip() for origin in origins.split(",") if origin.strip()],
    )


settings = get_settings()
