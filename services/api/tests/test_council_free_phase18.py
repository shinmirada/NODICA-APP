"""Mock-only multiagent integration; never makes external provider calls."""
import json
from dataclasses import replace
from types import SimpleNamespace

import httpx
import pytest

from app.providers.gateway import Completion, ModelConfig, complete, role_config
from app.schemas.agents import ReviewRequest


@pytest.mark.parametrize('role,model', [
    ('primary', 'qwen/qwen3.8-27b'),
    ('security', 'openai/gpt-oss-120b'),
    ('quality', 'openai/gpt-oss-20b'),
])
def test_each_agent_has_independent_environment_key(monkeypatch, role, model):
    prefix = 'NODICA_' + role.upper() + '_'
    monkeypatch.setenv(prefix + 'PROVIDER', 'groq')
    monkeypatch.setenv(prefix + 'BASE_URL', 'https://api.groq.com/openai/v1')
    monkeypatch.setenv(prefix + 'MODEL', model)
    monkeypatch.setenv(prefix + 'API_KEY', 'fake-secret-' + role)
    cfg = role_config(role)
    assert cfg.api_key == 'fake-secret-' + role
    assert cfg.model == model
    assert cfg.is_configured


@pytest.mark.asyncio
@pytest.mark.parametrize('role,model', [
    ('primary', 'qwen/qwen3.8-27b'),
    ('security', 'openai/gpt-oss-120b'),
    ('quality', 'openai/gpt-oss-20b'),
])
async def test_groq_role_payloads_are_minimal_and_bounded(role, model):
    seen = []
    def handler(request):
        body = json.loads(request.content)
        seen.append((body, request.headers['Authorization']))
        assert body['model'] == model
        assert body['reasoning_effort'] == 'low'
        assert body['include_reasoning'] is False
        assert body['stream'] is False
        assert 'tools' not in body
        assert 'tool_choice' not in body
        if role in {'security', 'quality'}:
            assert body['response_format'] == {'type':'json_object'}
        else:
            assert 'response_format' not in body
        content = '{"findings": []}' if role != 'primary' else 'Se requiere revision humana.'
        return httpx.Response(200, json={
            'model': model,
            'choices': [{'message': {'content': content, 'reasoning': 'not-to-expose'}}],
            'usage': {'prompt_tokens': 4, 'completion_tokens': 2},
        })
    cfg=ModelConfig(role=role, provider='groq', model=model, base_url='https://api.groq.com/openai/v1',
                    api_key='fake-'+role, max_output_tokens=450)
    resp=await complete(cfg, [
        {'role':'system','content':'Solo prueba ficticia'},
        {'role':'user','content':'Codigo sintetico sin credenciales'},
    ],transport=httpx.MockTransport(handler))
    assert len(seen) == 1
    assert seen[0][1] == 'Bearer fake-' + role
    assert 'not-to-expose' not in resp.content


@pytest.mark.asyncio
async def test_council_delegates_to_three_independent_models_and_synthesizes(monkeypatch):
    import app.agent_engine.orchestrator as engine
    monkeypatch.setattr(engine, 'settings', SimpleNamespace(allow_external_llm=True))
    for role, model in [('primary', 'qwen/qwen3.8-27b'),
                        ('security', 'openai/gpt-oss-120b'),
                        ('quality', 'openai/gpt-oss-20b')]:
        prefix=f'NODICA_{role.upper()}_'
        monkeypatch.setenv(prefix+'PROVIDER', 'groq')
        monkeypatch.setenv(prefix+'BASE_URL', 'https://api.groq.com/openai/v1')
        monkeypatch.setenv(prefix+'MODEL', model)
        monkeypatch.setenv(prefix+'API_KEY', 'distinct-fake-'+role)
    calls=[]
    async def fake_complete(cfg, messages):
        calls.append((cfg, messages))
        assert all(cfg.api_key not in str(msg) for msg in messages)
        if cfg.role == 'primary':
            return Completion(content='Sintesis de los dos auditores. Revision humana.',model=cfg.model)
        if cfg.role == 'security':
            return Completion(content='{"findings":[]}',model=cfg.model)
        return Completion(content='{"findings":[{"file":"src/utils/metrics.ts","line":2,"severity":"medium","claim":"Se requiere validar denominador","evidence":"return total / values.length","recommendation":"Revisar lista vacia"}]}',model=cfg.model)
    monkeypatch.setattr(engine,'complete',fake_complete)
    request=ReviewRequest.model_validate({
        'files':[{'path':'src/utils/metrics.ts', 'content':'const total = 0\nreturn total / values.length'}],
        'focus':'full','allow_external':True,'synthetic_data_confirmed':True,
    })
    outcome=await engine.review_council(request)
    assert outcome.mode=='council'
    assert outcome.arbiter_summary
    assert {x.role for x in outcome.agent_reports} == {'primary','security','quality'}
    assert all(x.status=='completed' for x in outcome.agent_reports)
    assert len(calls)==3
    assert len({x.api_key for x,_ in calls})==3
    assert len({x.model for x,_ in calls})==3
    assert len({x.context_id for x in outcome.agent_reports})==3
    assert next(x for x in outcome.agent_reports if x.role=='quality').claims[0].evidence_matches_source is True
    coordinator_input = str(next(msg for cfg,msg in calls if cfg.role=='primary'))
    assert 'const total = 0' not in coordinator_input  # Only validated bounded claims, not raw source


@pytest.mark.asyncio
async def test_council_failed_specialist_cannot_block_coordinator(monkeypatch):
    import app.agent_engine.orchestrator as engine
    from app.providers.gateway import ProviderFailure
    monkeypatch.setattr(engine,'settings',SimpleNamespace(allow_external_llm=True))
    cfg=ModelConfig(role='primary',provider='groq',model='qwen/qwen3.8-27b',base_url='https://api.groq.com/openai/v1',api_key='fake',max_output_tokens=300)
    monkeypatch.setattr(engine,'role_config',lambda role: replace(cfg,role=role))
    async def mock_complete(config,messages):
        if config.role == 'security':
            raise ProviderFailure('provider_http_429')
        return Completion(content='{ "findings": [] }' if config.role=='quality' else 'Revision humana necesaria.',model=config.model)
    monkeypatch.setattr(engine,'complete',mock_complete)
    request=ReviewRequest.model_validate({'files':[{'path':'src/sample.py','content':'x = 1'}],
                                         'focus':'full','allow_external':True,'synthetic_data_confirmed':True})
    result=await engine.review_council(request)
    assert result.mode=='council'
    assert next(x for x in result.agent_reports if x.role=='security').error_code=='provider_http_429'
    assert next(x for x in result.agent_reports if x.role=='primary').status=='completed'
