"""Constrained OpenAI-compatible Chat Completions adapter for approved providers.

No tools, browsing, file transfers, model-side memory, or arbitrary user-supplied URLs.
Provider security and legal approval is REQUIRED before sending non-synthetic data.
"""
import asyncio
from dataclasses import dataclass
from os import getenv
from urllib.parse import urlparse
from typing import Literal

import httpx

Role = Literal['primary', 'security', 'quality', 'training']
APPROVED_ROLES: tuple[Role, ...] = ('primary', 'security', 'quality', 'training')


class ProviderFailure(Exception):
    """Safe machine-readable failure. Does not include response body or secrets."""
    def __init__(self, code: str):
        self.code = code
        super().__init__(code)


@dataclass(frozen=True)
class ModelConfig:
    role: Role
    provider: str
    model: str
    base_url: str
    api_key: str
    max_output_tokens: int

    @property
    def is_configured(self) -> bool:
        return bool(self.provider and self.model and self.api_key and self.base_url)


def role_config(role: Role) -> ModelConfig:
    prefix = f'NODICA_{role.upper()}_'
    try:
        requested = int(getenv(prefix + 'MAX_OUTPUT_TOKENS', '1600' if role == 'training' else ('800' if role == 'primary' else '350')))
    except ValueError as exc:
        raise ProviderFailure('invalid_token_budget') from exc
    cap = 2000 if role == 'training' else (1000 if role == 'primary' else 500)
    # In this MVP the primary reserves an independent call, input and output budget.
    return ModelConfig(
        role=role,
        provider=getenv(prefix + 'PROVIDER', '').strip().lower(),
        model=getenv(prefix + 'MODEL', '').strip(),
        base_url=getenv(prefix + 'BASE_URL', '').strip().rstrip('/'),
        api_key=getenv(prefix + 'API_KEY', '').strip(),
        max_output_tokens=max(100, min(requested, cap)),
    )


def validate_endpoint(config: ModelConfig) -> str:
    """Server-side provider allowlist; redirect following and env proxies disabled."""
    if config.provider not in {'deepseek', 'qwen'}:
        raise ProviderFailure('provider_not_approved')
    try:
        parsed = urlparse(config.base_url)
    except ValueError as exc:
        raise ProviderFailure('provider_url_not_approved') from exc
    if parsed.scheme != 'https' or not parsed.hostname or parsed.port not in {None, 443}:
        raise ProviderFailure('provider_url_not_approved')
    if parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ProviderFailure('provider_url_not_approved')
    host = parsed.hostname.lower()
    if config.provider == 'deepseek':
        if host != 'api.deepseek.com' or parsed.path not in {'', '/', '/v1'}:
            raise ProviderFailure('provider_url_not_approved')
    else:
        approved = host in {'dashscope.aliyuncs.com', 'dashscope-intl.aliyuncs.com'} or host.endswith('.maas.aliyuncs.com')
        if not approved or parsed.path not in {'', '/', '/compatible-mode/v1'}:
            raise ProviderFailure('provider_url_not_approved')
    return config.base_url + '/chat/completions'


@dataclass(frozen=True)
class Completion:
    content: str
    model: str
    input_tokens: int | None = None
    output_tokens: int | None = None


async def complete(config: ModelConfig, messages: list[dict[str, str]], *, transport: httpx.AsyncBaseTransport | None = None) -> Completion:
    if not config.is_configured:
        raise ProviderFailure('provider_not_configured')
    url = validate_endpoint(config)
    if len(messages) > 5 or any(m.get('role') not in {'system', 'user'} or len(m.get('content', '')) > (18000 if config.role == 'training' else 9000) for m in messages):
        raise ProviderFailure('context_limit_exceeded')
    payload = {
        'model': config.model, 'messages': messages,
        'temperature': 0.1,
        'max_tokens': config.max_output_tokens,
        'stream': False,
        # NO tools, NO tool_choice, NO external search.
    }
    headers = {'Authorization': f'Bearer {config.api_key}', 'Content-Type': 'application/json'}
    timeout = httpx.Timeout(18.0, connect=5.0)
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=False, trust_env=False, transport=transport) as client:
        for attempt in range(2):
            try:
                response = await client.post(url, headers=headers, json=payload)
            except httpx.RequestError as exc:
                if attempt == 0:
                    await asyncio.sleep(0.15)
                    continue
                raise ProviderFailure('provider_timeout_or_network') from exc
            if response.status_code in {429, 502, 503, 504} and attempt == 0:
                await asyncio.sleep(0.2)
                continue
            if response.status_code < 200 or response.status_code >= 300:
                # Do not expose upstream body. It could contain secrets or input content.
                raise ProviderFailure(f'provider_http_{response.status_code}')
            try:
                data = response.json()
                content = data['choices'][0]['message']['content']
                if not isinstance(content, str) or not content.strip():
                    raise ValueError('empty content')
                usage = data.get('usage', {})
                return Completion(content=content[:12000], model=str(data.get('model') or config.model),
                                  input_tokens=usage.get('prompt_tokens'), output_tokens=usage.get('completion_tokens'))
            except (KeyError, IndexError, ValueError, TypeError) as exc:
                raise ProviderFailure('invalid_provider_response') from exc
    raise ProviderFailure('provider_unavailable')
