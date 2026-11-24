"""Server-owned runtime settings. Secrets are never serialized into API responses."""
from dataclasses import dataclass
from os import getenv


def env_flag(name: str, default: bool = False) -> bool:
    return getenv(name, 'true' if default else 'false').lower() in {'1', 'true', 'yes'}


@dataclass(frozen=True)
class Settings:
    environment: str
    allowed_origins: list[str]
    allow_external_llm: bool
    demo_token: str


def get_settings() -> Settings:
    origins = getenv('NODICA_ALLOWED_ORIGINS', 'http://localhost:5173')
    return Settings(
        environment=getenv('NODICA_ENV', 'development'),
        allowed_origins=[x.strip() for x in origins.split(',') if x.strip()],
        allow_external_llm=env_flag('NODICA_ALLOW_EXTERNAL_LLM'),
        demo_token=getenv('NODICA_DEMO_TOKEN', ''),
    )


settings = get_settings()
