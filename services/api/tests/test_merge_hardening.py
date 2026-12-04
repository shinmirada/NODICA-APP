"""Regressions found while integrating agent branches; synthetic data only."""
import asyncio
import time
from dataclasses import replace
from uuid import uuid4

import httpx
import pytest
from fastapi.testclient import TestClient

from app.agent_engine.contexts import new_conversation
from app.auth.jwt_auth import decode_and_verify_jwt
from app.company_context.registry import demo_company
from app.core import config
from app.core.config import settings
from app.messaging.contracts import JobEnvelope, JobType
from app.messaging.worker import IdempotentJobConsumer
from app.providers.gateway import ModelConfig, ProviderFailure, complete
from app.retrieval.store import DocumentValidationError, tenant_document_store
from app.main import app
from tests.test_p0a_auth_acl import _make_jwt


def model_config() -> ModelConfig:
    return ModelConfig(role='security', provider='deepseek', model='mock',
                       api_key='mock-key', base_url='https://api.deepseek.com',
                       max_output_tokens=200)


@pytest.mark.asyncio
@pytest.mark.parametrize('sensitive_text', [
    'Contact address is alice.smith@example-corp.com',
    'password = "test-only-super-secret-1234"',
])
async def test_llm_egress_blocks_sensitive_input_before_transport(sensitive_text):
    calls = []

    def mock(request):
        calls.append(request)
        return httpx.Response(200, json={'choices': [{'message': {'content': 'not expected'}}]})

    messages = [{'role': 'system', 'content': 'System instructions'},
                {'role': 'user', 'content': sensitive_text}]
    with pytest.raises(ProviderFailure, match='egress_blocked_sensitive_data'):
        await complete(model_config(), messages, transport=httpx.MockTransport(mock))
    assert calls == []


@pytest.mark.asyncio
async def test_system_payload_sensitive_is_also_blocked():
    with pytest.raises(ProviderFailure, match='egress_blocked_sensitive_data'):
        await complete(model_config(), [
            {'role': 'system', 'content': 'private: alice@example-corp.com'},
            {'role': 'user', 'content': 'synthetic request'},
        ])


@pytest.mark.asyncio
async def test_concurrent_worker_deliveries_execute_once():
    started = asyncio.Event()
    release = asyncio.Event()
    calls = []

    async def handler(env):
        calls.append(env.job_id)
        started.set()
        await release.wait()

    worker = IdempotentJobConsumer(handler)
    jid = uuid4()
    job = JobEnvelope(job_id=jid, correlation_id=uuid4(), kind=JobType.ingest_demo_document,
                      resource_ref='demo:manual')
    payload = job.model_dump_json().encode()
    first = asyncio.create_task(worker.process_raw(payload))
    await started.wait()
    second = await worker.process_raw(payload)
    assert second.action == 'retry' and second.reason == 'job_in_progress'
    release.set()
    assert (await first).status == 'completed'
    assert (await worker.process_raw(payload)).status == 'duplicate_ignored'
    assert calls == [jid]


def test_non_demo_company_never_inherits_demo_policy():
    demo_rules = demo_company().operational_rules
    assert demo_rules
    ctx = new_conversation('security', request_trace_id='example', task_data={}, org_id='org-other')
    assert ctx.policy_version == 'tenant-isolated-v1'
    for rule in demo_rules:
        assert rule not in ctx.system_message


def test_ingest_rejects_personal_email_and_duplicate_versions():
    tenant_document_store.clear()
    with pytest.raises(DocumentValidationError):
        tenant_document_store.ingest(org_id='org-a', doc_id='bad', version='1', title='Synthetic',
                                     text='Contact maria@example.com for onboarding.')
    tenant_document_store.ingest(org_id='org-a', doc_id='ok', version='1', title='Synthetic',
                                 text='Documentacion de orientacion para el nuevo ingreso.')
    with pytest.raises(DocumentValidationError):
        tenant_document_store.ingest(org_id='org-a', doc_id='ok', version='1', title='Synthetic',
                                     text='Documentacion repetida para el nuevo ingreso.')
    tenant_document_store.clear()


def test_demo_knowledge_route_disabled_by_default():
    import app.auth.demo_guard as guard
    import app.routes.knowledge as knowledge
    from unittest.mock import patch
    jwt_secret = 'synthetic-only-secret-with-more-than-32-bytes'
    jwt_settings = replace(settings, jwt_secret=jwt_secret, jwt_issuer='https://auth.synthetic.test',
                           jwt_audience='nodica-api', enable_demo_knowledge_api=False)
    token = _make_jwt({'sub': 'admin-a', 'org_id': 'org-a', 'roles': ['admin'],
                       'exp': int(time.time()) + 180, 'iss': 'https://auth.synthetic.test',
                       'aud': 'nodica-api'}, secret=jwt_secret)
    with patch.object(guard, 'settings', jwt_settings), patch.object(knowledge, 'settings', jwt_settings):
        response = TestClient(app).post('/api/v1/knowledge/documents', headers={'Authorization': f'Bearer {token}'},
                                        json={'doc_id': 'doc', 'version': '1', 'title': 'Synthetic Guide',
                                              'text': 'Instructions for synthetic onboarding only.',
                                              'allowed_roles': ['learner'], 'synthetic_data_confirmed': True})
    assert response.status_code == 404


def test_demo_knowledge_authz_and_tenant_scoping():
    import app.auth.demo_guard as guard
    import app.routes.knowledge as knowledge
    from unittest.mock import patch
    tenant_document_store.clear()
    jwt_secret = 'synthetic-only-secret-with-more-than-32-bytes'
    jwt_settings = replace(settings, jwt_secret=jwt_secret, jwt_issuer='https://auth.synthetic.test',
                           jwt_audience='nodica-api', enable_demo_knowledge_api=True)

    def headers(org, role):
        token = _make_jwt({'sub': f'{role}-{org}', 'org_id': org, 'roles': [role],
                           'exp': int(time.time()) + 180, 'iss': 'https://auth.synthetic.test',
                           'aud': 'nodica-api'}, secret=jwt_secret)
        return {'Authorization': f'Bearer {token}'}

    data = {'doc_id': 'onboarding', 'version': '1', 'title': 'Synthetic Onboarding',
            'text': 'Synthetic welcome instructions to new employees.',
            'allowed_roles': ['learner'], 'synthetic_data_confirmed': True}
    with patch.object(guard, 'settings', jwt_settings), patch.object(knowledge, 'settings', jwt_settings):
        c = TestClient(app)
        assert c.post('/api/v1/knowledge/documents', headers=headers('org-a','learner'), json=data).status_code == 403
        assert c.post('/api/v1/knowledge/documents', headers=headers('org-a','admin'), json=data).status_code == 201
        assert len(c.get('/api/v1/knowledge/search', headers=headers('org-a','learner'), params={'q': 'welcome'}).json()['matches']) == 1
        assert c.get('/api/v1/knowledge/search', headers=headers('org-b','learner'), params={'q': 'welcome'}).json()['matches'] == []
        assert c.post('/api/v1/knowledge/retire', headers=headers('org-b','admin'),
                      json={'doc_id': 'onboarding', 'version': '1'}).status_code == 404
        assert c.post('/api/v1/knowledge/retire', headers=headers('org-a','admin'),
                      json={'doc_id': 'onboarding', 'version': '1'}).status_code == 200
    tenant_document_store.clear()


def test_production_defaults_fail_closed(monkeypatch):
    monkeypatch.setenv('NODICA_ENV', 'production')
    monkeypatch.setenv('NODICA_DEMO_TOKEN', 'unsafe-demo')
    with pytest.raises(RuntimeError, match='Demo authentication'):
        config.get_settings()
    monkeypatch.delenv('NODICA_DEMO_TOKEN')
    monkeypatch.delenv('NODICA_JWT_SECRET', raising=False)
    with pytest.raises(RuntimeError, match='strong JWT secret'):
        config.get_settings()


def test_oversized_jwt_is_rejected():
    from fastapi import HTTPException
    with pytest.raises(HTTPException) as exc:
        decode_and_verify_jwt('a'*9000, secret='irrelevant')
    assert exc.value.status_code == 401
