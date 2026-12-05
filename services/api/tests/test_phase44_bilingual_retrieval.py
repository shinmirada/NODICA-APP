"""Retrieval across EN/ES for documented demo policies; no unrelated source leakage."""
import asyncio
from types import SimpleNamespace
from uuid import uuid4

import pytest

from app.company_context.registry import retrieve_demo_sources, retrieve_sources_for_org
from app.providers.gateway import Completion, ModelConfig
from app.schemas.training import TrainingAskRequest


@pytest.mark.parametrize(('question', 'source_id'), [
    ('¿Cómo solicito permisos mínimos?', 'demo-onboarding-1'),
    ('How do I request minimum access permissions?', 'demo-onboarding-1'),
    ('Explain in two steps how a new employee at Horizonte Labs should request minimum access permissions, using only authorized reference documents.', 'demo-onboarding-1'),
    ('¿Qué exige la política de revisión de código?', 'demo-security-1'),
    ('¿Tus fuentes internas me permiten auditar los casos de revisión de código?', 'demo-security-1'),
    ('What evidence is needed for a code review?', 'demo-security-1'),
])
def test_supported_bilingual_questions_retrieve_cited_source(question, source_id):
    assert source_id in {s.id for s in retrieve_demo_sources(question)}


@pytest.mark.parametrize('question', [
    'How do I expense a taxi ride?',
    '¿Cuál es la política de reembolso de viáticos?',
    'How do I obtain approval for a travel refund?',
])
def test_unknown_business_policies_remain_unanswered(question):
    assert retrieve_demo_sources(question) == []


def test_bilingual_retrieval_does_not_change_tenant_scope():
    assert retrieve_sources_for_org('How do I request minimum access permissions?', 'another-tenant') == []


def test_english_question_reaches_training_llm_when_sources_and_consent_exist(monkeypatch):
    from app.training_core import service as training
    monkeypatch.setattr(training, 'settings', SimpleNamespace(allow_external_llm=True))
    cfg = ModelConfig(role='training', provider='groq', model='qwen/qwen3.8-27b',
                      base_url='https://api.groq.com/openai/v1', api_key='mock-test-only', max_output_tokens=800)
    monkeypatch.setattr(training, 'role_config', lambda role: cfg if role == 'training' else None)
    calls = []

    async def fake_complete(config, messages):
        calls.append((config, messages))
        return Completion(content='Request only the minimum permissions, as described in [demo-onboarding-1].', model='mock')

    monkeypatch.setattr(training, 'complete', fake_complete)
    response = asyncio.run(training.training_ask(TrainingAskRequest(
        question='How do I request minimum access permissions?',
        response_language='en', allow_external=True, synthetic_data_confirmed=True,
    )))
    assert response.mode == 'llm'
    assert 'demo-onboarding-1' in {citation.id for citation in response.citations}
    assert len(calls) == 1
    assert calls[0][0].role == 'training'
    assert 'international English' in calls[0][1][0]['content']


def test_unknown_question_does_not_contact_training_llm(monkeypatch):
    from app.training_core import service as training
    monkeypatch.setattr(training, 'settings', SimpleNamespace(allow_external_llm=True))

    async def forbidden(*args, **kwargs):
        raise AssertionError('No documented topic: LLM must not be called')

    monkeypatch.setattr(training, 'complete', forbidden)
    response = asyncio.run(training.training_ask(TrainingAskRequest(
        question='How do I expense a taxi ride?',
        response_language='en', allow_external=True, synthetic_data_confirmed=True,
    )))
    assert response.mode == 'grounded_local'
    assert response.citations == []
