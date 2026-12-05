"""Constrained OpenAI-compatible Chat Completions adapter for approved providers.

No tools, browsing, file transfers, model-side memory, or arbitrary user-supplied URLs.
Provider security and legal approval is REQUIRED before sending non-synthetic data.
"""
import asyncio
from dataclasses import dataclass
import logging
from os import getenv
from threading import RLock
import time
from urllib.parse import urlparse
from typing import Literal

import httpx

from app.core.data_guard import possible_egress_risk

logger = logging.getLogger('nodica.providers')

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
    budget_tokens: int = 0
    fallback_enabled: bool = False

    @property
    def is_configured(self) -> bool:
        return bool(self.provider and self.model and self.api_key and self.base_url)


class RoleUsageLedger:
    """In-memory per-role token ledger to enforce bounded budgets without sharing across roles."""

    def __init__(self) -> None:
        self._tokens_by_role: dict[str, int] = {}
        self._lock = RLock()

    def used(self, role: str) -> int:
        with self._lock:
            return self._tokens_by_role.get(role, 0)

    def check_budget(self, config: ModelConfig) -> None:
        if config.budget_tokens > 0 and self.used(config.role) >= config.budget_tokens:
            raise ProviderFailure('role_budget_exceeded')

    def record(self, role: str, input_tokens: int | None, output_tokens: int | None) -> int:
        total = max(0, int(input_tokens or 0)) + max(0, int(output_tokens or 0))
        with self._lock:
            self._tokens_by_role[role] = self._tokens_by_role.get(role, 0) + total
            return self._tokens_by_role[role]

    def reset(self) -> None:
        with self._lock:
            self._tokens_by_role.clear()


usage_ledger = RoleUsageLedger()


def role_config(role: Role) -> ModelConfig:
    prefix = f'NODICA_{role.upper()}_'
    try:
        requested = int(getenv(prefix + 'MAX_OUTPUT_TOKENS', '1600' if role == 'training' else ('800' if role == 'primary' else '350')))
    except ValueError as exc:
        raise ProviderFailure('invalid_token_budget') from exc
    cap = 2000 if role == 'training' else (1000 if role == 'primary' else 500)
    try:
        budget = max(0, int(getenv(prefix + 'BUDGET_TOKENS', '0')))
    except ValueError as exc:
        raise ProviderFailure('invalid_token_budget') from exc
    fallback_enabled = getenv(prefix + 'FALLBACK_ENABLED', 'false').lower() in {'1', 'true', 'yes'}
    # In this MVP the primary reserves an independent call, input and output budget.
    return ModelConfig(
        role=role,
        provider=getenv(prefix + 'PROVIDER', '').strip().lower(),
        model=getenv(prefix + 'MODEL', '').strip(),
        base_url=getenv(prefix + 'BASE_URL', '').strip().rstrip('/'),
        api_key=getenv(prefix + 'API_KEY', '').strip(),
        max_output_tokens=max(100, min(requested, cap)),
        budget_tokens=budget,
        fallback_enabled=fallback_enabled,
    )


def role_fallback_config(role: Role) -> ModelConfig | None:
    """Explicit opt-in fallback for a single role. Never borrows another role's credentials."""
    prefix = f'NODICA_{role.upper()}_FALLBACK_'
    if getenv(f'NODICA_{role.upper()}_FALLBACK_ENABLED', 'false').lower() not in {'1', 'true', 'yes'}:
        return None
    primary_cfg = role_config(role)
    cfg = ModelConfig(
        role=role,
        provider=getenv(prefix + 'PROVIDER', '').strip().lower(),
        model=getenv(prefix + 'MODEL', '').strip(),
        base_url=getenv(prefix + 'BASE_URL', '').strip().rstrip('/'),
        api_key=getenv(prefix + 'API_KEY', '').strip(),
        max_output_tokens=primary_cfg.max_output_tokens,
        budget_tokens=primary_cfg.budget_tokens,
        fallback_enabled=False,
    )
    return cfg if cfg.is_configured else None


def validate_endpoint(config: ModelConfig) -> str:
    """Server-side provider allowlist; redirect following and env proxies disabled."""
    if config.provider not in {'deepseek', 'qwen', 'groq', 'openrouter', 'ollama'}:
        raise ProviderFailure('provider_not_approved')
    try:
        parsed = urlparse(config.base_url)
    except ValueError as exc:
        raise ProviderFailure('provider_url_not_approved') from exc
    if not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ProviderFailure('provider_url_not_approved')
    host = parsed.hostname.lower()

    if config.provider == 'ollama':
        # Explicit local-only mode for the MVP. Never allow arbitrary HTTP hosts,
        # ports or paths, and do not permit this lab adapter in production.
        if (getenv('NODICA_ENV', 'development').strip().lower() == 'production'
                or parsed.scheme != 'http'
                or host not in {'127.0.0.1', 'localhost'}
                or parsed.port != 11434
                or parsed.path != '/v1'):
            raise ProviderFailure('provider_url_not_approved')
        if not (config.model == 'qwen3' or config.model.startswith('qwen3:')):
            raise ProviderFailure('model_not_approved')
    else:
        if parsed.scheme != 'https' or parsed.port not in {None, 443}:
            raise ProviderFailure('provider_url_not_approved')
        approved_endpoints = {
            'deepseek': {('api.deepseek.com', ''), ('api.deepseek.com', '/'), ('api.deepseek.com', '/v1')},
            'groq': {('api.groq.com', '/openai/v1')},
            'openrouter': {('openrouter.ai', '/api/v1')},
        }
        if config.provider == 'qwen':
            approved = (host in {'dashscope.aliyuncs.com', 'dashscope-intl.aliyuncs.com'}
                        or host.endswith('.maas.aliyuncs.com'))
            if not approved or parsed.path not in {'', '/', '/compatible-mode/v1'}:
                raise ProviderFailure('provider_url_not_approved')
        elif (host, parsed.path) not in approved_endpoints.get(config.provider, set()):
            raise ProviderFailure('provider_url_not_approved')

        if config.provider == 'openrouter' and not config.model.endswith(':free'):
            # Avoid a paid-model request, even if a key later acquires credits.
            raise ProviderFailure('model_must_be_free')
        if config.provider == 'groq' and config.model not in {
            'qwen/qwen3.8-27b', 'openai/gpt-oss-20b', 'openai/gpt-oss-120b'
        }:
            raise ProviderFailure('model_not_approved')
    return config.base_url + '/chat/completions'


@dataclass(frozen=True)
class Completion:
    content: str
    model: str
    input_tokens: int | None = None
    output_tokens: int | None = None


def _retry_delay(response: httpx.Response, attempt: int) -> float:
    retry_after = response.headers.get('Retry-After', '').strip()
    if retry_after.isdigit():
        return min(float(retry_after), 2.0)
    return 0.2 * (attempt + 1)


async def _invoke_once(
    config: ModelConfig,
    messages: list[dict[str, str]],
    *,
    transport: httpx.AsyncBaseTransport | None = None,
) -> Completion:
    url = validate_endpoint(config)
    payload = {
        'model': config.model, 'messages': messages,
        'temperature': 0.1,
        'max_tokens': config.max_output_tokens,
        'stream': False,
        # NO tools, NO tool_choice, NO external search.
    }
    # Qwen on Groq supports an explicit non-thinking mode for faster training demos.
    # Keep low reasoning for code-review roles; no tool-use is enabled.
    if config.provider == 'groq':
        # Specialists must return machine-readable findings for source validation.
        # This is provider-side JSON syntax guidance, not evidence verification.
        if config.role in {'security', 'quality'}:
            payload['response_format'] = {'type': 'json_object'}
        if config.model == 'qwen/qwen3.8-27b':
            payload['reasoning_effort'] = 'none' if config.role == 'training' else 'low'
            payload['temperature'] = 0.7 if config.role == 'training' else 1.0
        elif config.model in {'openai/gpt-oss-20b', 'openai/gpt-oss-120b'}:
            payload['reasoning_effort'] = 'low'
            payload['temperature'] = 0.1
        # GPT-OSS returns reasoning separately; do not retain or expose it.
        payload['include_reasoning'] = False
    headers = {'Authorization': f'Bearer {config.api_key}', 'Content-Type': 'application/json'}
    timeout = httpx.Timeout(90.0 if config.provider == 'ollama' else 18.0, connect=5.0)
    started = time.monotonic()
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
                await asyncio.sleep(_retry_delay(response, attempt))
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
                in_tok = usage.get('prompt_tokens')
                out_tok = usage.get('completion_tokens')
                usage_ledger.record(config.role, in_tok, out_tok)
                elapsed_ms = int((time.monotonic() - started) * 1000)
                logger.info(
                    'provider_completion role=%s provider=%s model=%s in_tokens=%s out_tokens=%s ms=%d',
                    config.role, config.provider, str(data.get('model') or config.model),
                    in_tok, out_tok, elapsed_ms,
                )
                return Completion(
                    content=content[:12000],
                    model=str(data.get('model') or config.model),
                    input_tokens=in_tok,
                    output_tokens=out_tok,
                )
            except (KeyError, IndexError, ValueError, TypeError) as exc:
                raise ProviderFailure('invalid_provider_response') from exc
    raise ProviderFailure('provider_unavailable')


async def complete(
    config: ModelConfig,
    messages: list[dict[str, str]],
    *,
    transport: httpx.AsyncBaseTransport | None = None,
    fallback_config: ModelConfig | None = None,
) -> Completion:
    if not config.is_configured:
        raise ProviderFailure('provider_not_configured')
    usage_ledger.check_budget(config)
    if len(messages) > 5 or any(m.get('role') not in {'system', 'user'} or len(m.get('content', '')) > (18000 if config.role == 'training' else 9000) for m in messages):
        raise ProviderFailure('context_limit_exceeded')
    if any(possible_egress_risk(m.get('content', '')) for m in messages):
        raise ProviderFailure('egress_blocked_sensitive_data')
    try:
        return await _invoke_once(config, messages, transport=transport)
    except ProviderFailure as primary_exc:
        if primary_exc.code in {'egress_blocked_sensitive_data', 'context_limit_exceeded', 'role_budget_exceeded'}:
            raise
        explicit_fallback = fallback_config if fallback_config is not None else (
            role_fallback_config(config.role) if config.fallback_enabled else None
        )
        if explicit_fallback is None:
            raise
        logger.warning('provider_fallback role=%s reason=%s', config.role, primary_exc.code)
        return await _invoke_once(explicit_fallback, messages, transport=transport)
