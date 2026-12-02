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
    jwt_secret: str = ''
    jwt_issuer: str = ''
    jwt_audience: str = ''
    jwt_algorithm: str = 'HS256'


def get_settings() -> Settings:
    origins = getenv('NODICA_ALLOWED_ORIGINS', 'http://localhost:5173')
    return Settings(
        environment=getenv('NODICA_ENV', 'development'),
        allowed_origins=[x.strip() for x in origins.split(',') if x.strip()],
        allow_external_llm=env_flag('NODICA_ALLOW_EXTERNAL_LLM'),
        demo_token=getenv('NODICA_DEMO_TOKEN', ''),
        jwt_secret=getenv('NODICA_JWT_SECRET', ''),
        jwt_issuer=getenv('NODICA_JWT_ISSUER', ''),
        jwt_audience=getenv('NODICA_JWT_AUDIENCE', ''),
        jwt_algorithm=getenv('NODICA_JWT_ALGORITHM', 'HS256'),
    )


settings = get_settings()
