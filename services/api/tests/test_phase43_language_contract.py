from dataclasses import replace
from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app
from app.core.config import settings
from app.agent_engine.contexts import new_conversation
from app.training_core.context import make_training_context
from app.company_context.registry import retrieve_demo_sources

client = TestClient(app)
HEADERS = {'X-Nodica-Demo-Token': 'local-training-token'}


def test_api_language_field_is_strict(monkeypatch):
    import app.auth.demo_guard as guard
    monkeypatch.setattr(guard, 'settings', replace(settings, demo_token='local-training-token'))
    response = client.post('/api/v1/training/ask', headers=HEADERS,
                           json={'question': 'How can I request access?', 'response_language': 'fr'})
    assert response.status_code == 422
    response = client.post('/api/v1/reviews/council', headers=HEADERS,
                           json={'files': [{'path': 'x.ts', 'content': 'const a = 1'}],
                                 'response_language': 'fr'})
    assert response.status_code == 422


def test_learning_context_english_is_server_controlled():
    sources = retrieve_demo_sources('permisos seguridad')
    context = make_training_context('How do I request minimum permissions?', sources, [],
                                    uuid4().hex, response_language='en')
    assert 'international English' in context.system_message
    assert 'response_language' not in context.user_message
    assert 'How do I request' in context.user_message
    spanish = make_training_context('Como solicito permisos?', sources, [], uuid4().hex,
                                    response_language='es')
    assert 'in Spanish' in spanish.system_message


def test_code_core_delegates_use_selected_language():
    for role in ('primary', 'security', 'quality'):
        ctx = new_conversation(role, request_trace_id=uuid4().hex,
                               task_data={'findings': []}, response_language='en')
        assert 'international English' in ctx.system_message
        assert role in ctx.user_message
        ctx_es = new_conversation(role, request_trace_id=uuid4().hex,
                                  task_data={'findings': []}, response_language='es')
        assert 'in Spanish' in ctx_es.system_message


def test_training_local_fallback_matches_selected_language(monkeypatch):
    import app.auth.demo_guard as guard
    monkeypatch.setattr(guard, 'settings', replace(settings, demo_token='local-training-token'))
    body = {'question': 'How do I request permissions?', 'response_language': 'en',
            'allow_external': False, 'synthetic_data_confirmed': False}
    response = client.post('/api/v1/training/ask', headers=HEADERS, json=body)
    assert response.status_code == 200, response.text
    assert response.json()['mode'] == 'grounded_local'
    assert 'approved sources' in response.json()['answer'] or 'approved business sources' in response.json()['answer']
    assert 'Orientacion inicial' not in response.json()['answer']
