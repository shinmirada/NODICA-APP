"""Constrained free-tier remote and local Qwen providers, no outbound traffic."""
import json
from dataclasses import replace

import httpx
import pytest

from app.providers.gateway import ModelConfig, ProviderFailure, complete, validate_endpoint


def cfg(provider, base_url, model):
    return ModelConfig(role='training', provider=provider, model=model,
                       base_url=base_url, api_key='mock-only-not-a-real-key',
                       max_output_tokens=250)


@pytest.mark.parametrize('provider,url,model,expected', [
    ('groq', 'https://api.groq.com/openai/v1', 'qwen/qwen3.8-27b',
     'https://api.groq.com/openai/v1/chat/completions'),
    ('openrouter', 'https://openrouter.ai/api/v1', 'qwen/qwen3.8-27b:free',
     'https://openrouter.ai/api/v1/chat/completions'),
    ('ollama', 'http://127.0.0.1:11434/v1', 'qwen3:4b',
     'http://127.0.0.1:11434/v1/chat/completions'),
])
def test_free_provider_endpoint_is_allowlisted(provider, url, model, expected):
    assert validate_endpoint(cfg(provider, url, model)) == expected


@pytest.mark.parametrize('provider,url,model,expected_code', [
    ('openrouter', 'https://openrouter.ai/api/v1', 'qwen/qwen3.8-27b', 'model_must_be_free'),
    ('openrouter', 'https://evil.test/api/v1', 'qwen/qwen3.8-27b:free', 'provider_url_not_approved'),
    ('openrouter', 'https://openrouter.ai:8443/api/v1', 'qwen/qwen3.8-27b:free', 'provider_url_not_approved'),
    ('groq', 'https://api.groq.com/openai/v1', 'unknown-model', 'model_not_approved'),
    ('groq', 'https://api.groq.com.evil.test/openai/v1', 'qwen/qwen3.8-27b', 'provider_url_not_approved'),
    ('ollama', 'http://192.168.1.10:11434/v1', 'qwen3:4b', 'provider_url_not_approved'),
    ('ollama', 'http://127.0.0.1:8000/v1', 'qwen3:4b', 'provider_url_not_approved'),
    ('ollama', 'http://127.0.0.1:11434/v1', 'unknown:latest', 'model_not_approved'),
])
def test_unapproved_urls_and_paid_models_fail_closed(provider,url,model,expected_code):
    with pytest.raises(ProviderFailure) as error:
        validate_endpoint(cfg(provider,url,model))
    assert error.value.code == expected_code


def test_ollama_is_disabled_in_production(monkeypatch):
    monkeypatch.setenv('NODICA_ENV','production')
    with pytest.raises(ProviderFailure, match='provider_url_not_approved'):
        validate_endpoint(cfg('ollama','http://127.0.0.1:11434/v1','qwen3:4b'))


@pytest.mark.asyncio
@pytest.mark.parametrize('provider,url,model', [
    ('groq', 'https://api.groq.com/openai/v1', 'qwen/qwen3.8-27b'),
    ('openrouter', 'https://openrouter.ai/api/v1', 'qwen/qwen3.8-27b:free'),
    ('ollama', 'http://127.0.0.1:11434/v1', 'qwen3:4b'),
])
async def test_free_providers_work_via_mock_transport(provider,url,model):
    calls=[]
    def handler(request):
        calls.append(request)
        assert request.url.path.endswith('/chat/completions')
        assert json.loads(request.content)['model'] == model
        assert 'Bearer ' in request.headers['Authorization']
        return httpx.Response(200, json={
            'model': model,
            'choices': [{'message': {'content': 'Respuesta del modelo simulado.'}}],
            'usage': {'prompt_tokens': 15, 'completion_tokens': 6},
        })
    result = await complete(cfg(provider,url,model), [
        {'role':'system','content':'Contexto ficticio'},
        {'role':'user','content':'Pregunta sintética'},
    ], transport=httpx.MockTransport(handler))
    assert result.content == 'Respuesta del modelo simulado.'
    assert len(calls) == 1


@pytest.mark.asyncio
async def test_openrouter_paid_model_never_sends_request():
    calls=[]
    def handler(req):
        calls.append(req)
        return httpx.Response(200, json={})
    with pytest.raises(ProviderFailure, match='model_must_be_free'):
        await complete(cfg('openrouter','https://openrouter.ai/api/v1','paid/model'), [
            {'role':'user','content':'synthetic'},
        ],transport=httpx.MockTransport(handler))
    assert not calls
