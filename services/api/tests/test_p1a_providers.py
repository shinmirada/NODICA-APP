"""P1-A provider resilience tests: 429 retry, timeout, malformed JSON, budgets, and opt-in fallback."""
import httpx
import pytest

from app.providers.gateway import ModelConfig, ProviderFailure, complete, usage_ledger


def _cfg(
    role: str = 'security',
    provider: str = 'deepseek',
    base_url: str = 'https://api.deepseek.com',
    budget_tokens: int = 0,
    fallback_enabled: bool = False,
) -> ModelConfig:
    return ModelConfig(
        role=role,  # type: ignore[arg-type]
        provider=provider,
        model='test-model',
        base_url=base_url,
        api_key='fake-key-for-mock-test',
        max_output_tokens=300,
        budget_tokens=budget_tokens,
        fallback_enabled=fallback_enabled,
    )


MESSAGES = [
    {'role': 'system', 'content': 'Trusted system prompt.'},
    {'role': 'user', 'content': 'Synthetic review snippet.'},
]


@pytest.fixture(autouse=True)
def reset_ledger():
    usage_ledger.reset()
    yield
    usage_ledger.reset()


@pytest.mark.asyncio
async def test_retry_after_429_succeeds_on_second_attempt() -> None:
    calls = 0

    def handler(request: httpx.Request) -> httpx.Response:
        nonlocal calls
        calls += 1
        if calls == 1:
            return httpx.Response(429, headers={'Retry-After': '0'}, json={'error': 'rate_limited'})
        return httpx.Response(
            200,
            json={
                'model': 'test-model',
                'choices': [{'message': {'content': '{"findings": []}'}}],
                'usage': {'prompt_tokens': 12, 'completion_tokens': 8},
            },
        )

    transport = httpx.MockTransport(handler)
    result = await complete(_cfg(), MESSAGES, transport=transport)
    assert calls == 2
    assert result.input_tokens == 12
    assert result.output_tokens == 8
    assert usage_ledger.used('security') == 20


@pytest.mark.asyncio
async def test_persistent_429_and_timeout_raise_provider_failure() -> None:
    transport_429 = httpx.MockTransport(lambda req: httpx.Response(429, json={'error': 'busy'}))
    with pytest.raises(ProviderFailure) as exc_429:
        await complete(_cfg(), MESSAGES, transport=transport_429)
    assert exc_429.value.code == 'provider_http_429'

    def timeout_handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout('timed out', request=request)

    transport_timeout = httpx.MockTransport(timeout_handler)
    with pytest.raises(ProviderFailure) as exc_to:
        await complete(_cfg(), MESSAGES, transport=transport_timeout)
    assert exc_to.value.code == 'provider_timeout_or_network'


@pytest.mark.asyncio
async def test_malformed_provider_response_raises_invalid_provider_response() -> None:
    transport = httpx.MockTransport(lambda req: httpx.Response(200, json={'choices': []}))
    with pytest.raises(ProviderFailure) as exc:
        await complete(_cfg(), MESSAGES, transport=transport)
    assert exc.value.code == 'invalid_provider_response'


@pytest.mark.asyncio
async def test_role_budget_exceeded_blocks_subsequent_calls() -> None:
    transport = httpx.MockTransport(
        lambda req: httpx.Response(
            200,
            json={
                'model': 'test-model',
                'choices': [{'message': {'content': 'ok'}}],
                'usage': {'prompt_tokens': 60, 'completion_tokens': 50},
            },
        )
    )
    cfg = _cfg(role='quality', budget_tokens=100)
    await complete(cfg, MESSAGES, transport=transport)
    assert usage_ledger.used('quality') == 110
    with pytest.raises(ProviderFailure) as exc:
        await complete(cfg, MESSAGES, transport=transport)
    assert exc.value.code == 'role_budget_exceeded'


@pytest.mark.asyncio
async def test_explicit_opt_in_fallback_is_used_only_when_enabled() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.host == 'api.deepseek.com':
            return httpx.Response(500, json={'error': 'down'})
        return httpx.Response(
            200,
            json={
                'model': 'qwen-fallback',
                'choices': [{'message': {'content': '{"findings": []}'}}],
                'usage': {'prompt_tokens': 10, 'completion_tokens': 5},
            },
        )

    transport = httpx.MockTransport(handler)
    primary_cfg = _cfg(role='security', provider='deepseek', base_url='https://api.deepseek.com', fallback_enabled=True)
    fb_cfg = _cfg(
        role='security',
        provider='qwen',
        base_url='https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
    )
    res = await complete(primary_cfg, MESSAGES, transport=transport, fallback_config=fb_cfg)
    assert res.model == 'qwen-fallback'

    # Without fallback_config and without env opt-in, failure propagates.
    no_fb_cfg = _cfg(role='security', provider='deepseek', base_url='https://api.deepseek.com', fallback_enabled=False)
    with pytest.raises(ProviderFailure) as exc:
        await complete(no_fb_cfg, MESSAGES, transport=transport)
    assert exc.value.code == 'provider_http_500'
