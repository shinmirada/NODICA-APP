import httpx
import pytest
from types import SimpleNamespace

from app.providers.gateway import Completion, ModelConfig, ProviderFailure, complete
from app.schemas.agents import ReviewRequest


def _model(role='security'):
    return ModelConfig(
        role=role,
        provider='groq',
        model={
            'primary': 'qwen/qwen3.8-27b',
            'security': 'openai/gpt-oss-120b',
            'quality': 'openai/gpt-oss-20b',
        }[role],
        base_url='https://api.groq.com/openai/v1',
        api_key='test-placeholder-no-live-key',
        max_output_tokens=200,
    )


MESSAGES = [
    {'role': 'system', 'content': 'Review only synthetic examples.'},
    {'role': 'user', 'content': 'Synthetic TypeScript sample.'},
]


@pytest.mark.asyncio
async def test_groq_402_returns_safe_code_without_upstream_body():
    transport = httpx.MockTransport(
        lambda request: httpx.Response(402, json={'error': 'private-upstream-text-never-expose'})
    )
    with pytest.raises(ProviderFailure) as error:
        await complete(_model(), MESSAGES, transport=transport)
    assert error.value.code == 'provider_http_402'
    assert 'private-upstream-text' not in str(error.value)


@pytest.mark.asyncio
async def test_groq_503_retries_once_then_reports_failure():
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(503, json={'error': 'busy'})

    with pytest.raises(ProviderFailure) as error:
        await complete(_model(), MESSAGES, transport=httpx.MockTransport(handler))
    assert error.value.code == 'provider_http_503'
    assert len(calls) == 2


@pytest.mark.asyncio
async def test_groq_network_timeout_is_reported_without_crashing():
    def timeout_handler(request):
        raise httpx.ReadTimeout('simulated timeout', request=request)

    with pytest.raises(ProviderFailure) as error:
        await complete(_model(), MESSAGES, transport=httpx.MockTransport(timeout_handler))
    assert error.value.code == 'provider_timeout_or_network'


@pytest.mark.asyncio
async def test_partial_council_reports_failed_specialist_and_keeps_primary(monkeypatch):
    import app.agent_engine.orchestrator as engine

    monkeypatch.setattr(engine, 'settings', SimpleNamespace(allow_external_llm=True))
    monkeypatch.setattr(engine, 'role_config', _model)
    invoked = []

    async def fake_complete(config, messages):
        invoked.append(config.role)
        if config.role == 'security':
            raise ProviderFailure('provider_http_429')
        if config.role == 'quality':
            return Completion(content='{"findings":[]}', model=config.model)
        return Completion(content='Resumen parcial. Revision humana requerida.', model=config.model)

    monkeypatch.setattr(engine, 'complete', fake_complete)
    request = ReviewRequest.model_validate({
        'files': [{'path': 'src/sample.py', 'content': 'x = 1'}],
        'focus': 'full',
        'allow_external': True,
        'synthetic_data_confirmed': True,
    })
    result = await engine.review_council(request)
    assert result.mode == 'council'
    assert {report.role: report.status for report in result.agent_reports} == {
        'security': 'error', 'quality': 'completed', 'primary': 'completed'
    }
    assert any('Council incomplete' in warning and 'security' in warning for warning in result.warnings)
    assert result.arbiter_summary.startswith('Resumen parcial')
    assert set(invoked) == {'security', 'quality', 'primary'}


@pytest.mark.asyncio
async def test_primary_402_keeps_specialist_status_and_static_analysis(monkeypatch):
    import app.agent_engine.orchestrator as engine

    monkeypatch.setattr(engine, 'settings', SimpleNamespace(allow_external_llm=True))
    monkeypatch.setattr(engine, 'role_config', _model)

    async def fake_complete(config, messages):
        if config.role == 'primary':
            raise ProviderFailure('provider_http_402')
        return Completion(content='{"findings":[]}', model=config.model)

    monkeypatch.setattr(engine, 'complete', fake_complete)
    request = ReviewRequest.model_validate({
        'files': [{'path': 'src/utils/metrics.ts', 'content': 'return total / values.length'}],
        'focus': 'full',
        'allow_external': True,
        'synthetic_data_confirmed': True,
    })
    result = await engine.review_council(request)
    assert result.mode == 'static_plus_specialists'
    reports = {report.role: report for report in result.agent_reports}
    assert reports['primary'].status == 'error'
    assert reports['primary'].error_code == 'provider_http_402'
    assert reports['security'].status == 'completed'
    assert reports['quality'].status == 'completed'
    assert result.arbiter_summary is None
    assert any('Primary synthesis unavailable' in warning for warning in result.warnings)


@pytest.mark.asyncio
async def test_consent_missing_makes_no_external_calls(monkeypatch):
    import app.agent_engine.orchestrator as engine

    monkeypatch.setattr(engine, 'settings', SimpleNamespace(allow_external_llm=True))

    async def fail_if_called(config, messages):
        raise AssertionError('External model must not be called')

    monkeypatch.setattr(engine, 'complete', fail_if_called)
    request = ReviewRequest.model_validate({
        'files': [{'path': 'src/sample.py', 'content': 'x = 1'}],
        'focus': 'full',
        'allow_external': False,
        'synthetic_data_confirmed': True,
    })
    result = await engine.review_council(request)
    assert result.mode == 'static_only'
    assert all(report.status == 'skipped' for report in result.agent_reports)
