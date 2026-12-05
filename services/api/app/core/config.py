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
    enable_demo_knowledge_api: bool = False


def get_settings() -> Settings:
    origins = getenv('NODICA_ALLOWED_ORIGINS', 'http://localhost:5173')
    environment = getenv('NODICA_ENV', 'development').strip().lower()
    if environment not in {'development', 'test', 'production'}:
        raise RuntimeError('Invalid NODICA_ENV value')
    if environment == 'production':
        if getenv('NODICA_DEMO_TOKEN', ''):
            raise RuntimeError('Demo authentication must be disabled in production')
        if (len(getenv('NODICA_JWT_SECRET', '').encode('utf-8')) < 32 or
                not getenv('NODICA_JWT_ISSUER', '') or not getenv('NODICA_JWT_AUDIENCE', '')):
            raise RuntimeError('Production requires strong JWT secret, issuer and audience')
        if env_flag('NODICA_ENABLE_DEMO_KNOWLEDGE_API'):
            raise RuntimeError('Demo knowledge API must be disabled in production')
        if env_flag('NODICA_ALLOW_EXTERNAL_LLM') and not env_flag('NODICA_EXTERNAL_PROVIDER_APPROVED'):
            raise RuntimeError('External LLM processing requires explicit production provider approval')
    return Settings(
        environment=environment,
        allowed_origins=[x.strip() for x in origins.split(',') if x.strip()],
        allow_external_llm=env_flag('NODICA_ALLOW_EXTERNAL_LLM'),
        demo_token=getenv('NODICA_DEMO_TOKEN', ''),
        jwt_secret=getenv('NODICA_JWT_SECRET', ''),
        jwt_issuer=getenv('NODICA_JWT_ISSUER', ''),
        jwt_audience=getenv('NODICA_JWT_AUDIENCE', ''),
        jwt_algorithm=getenv('NODICA_JWT_ALGORITHM', 'HS256'),
        enable_demo_knowledge_api=env_flag('NODICA_ENABLE_DEMO_KNOWLEDGE_API'),
    )


settings = get_settings()
