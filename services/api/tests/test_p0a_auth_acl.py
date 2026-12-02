"""P0-A regression suite: JWT verification, RBAC permissions, and cross-tenant isolation."""
import base64
import hashlib
import hmac
import json
import time
from dataclasses import replace

import pytest
from fastapi.testclient import TestClient

from app.company_context.registry import Source, retrieve_sources_for_org
from app.core.config import settings
from app.main import app

client = TestClient(app)
JWT_SECRET = 'test-only-hs256-secret-key-32-bytes!'


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode('ascii')


def _make_jwt(
    payload: dict,
    *,
    secret: str = JWT_SECRET,
    header: dict | None = None,
) -> str:
    hdr = header if header is not None else {'alg': 'HS256', 'typ': 'JWT'}
    h_seg = _b64url(json.dumps(hdr, separators=(',', ':')).encode('utf-8'))
    p_seg = _b64url(json.dumps(payload, separators=(',', ':')).encode('utf-8'))
    signing_input = f'{h_seg}.{p_seg}'.encode('ascii')
    sig = hmac.new(secret.encode('utf-8'), signing_input, hashlib.sha256).digest()
    return f'{h_seg}.{p_seg}.{_b64url(sig)}'


@pytest.fixture(autouse=True)
def jwt_and_demo_settings(monkeypatch):
    import app.auth.demo_guard as guard
    import app.routes.agents as agents_routes

    configured = replace(
        settings,
        demo_token='local-demo-token',
        jwt_secret=JWT_SECRET,
        jwt_issuer='https://auth.nodica.test',
        jwt_audience='nodica-api',
    )
    monkeypatch.setattr(guard, 'settings', configured)
    monkeypatch.setattr(agents_routes, 'settings', configured)


def _auth_header(
    *,
    sub: str = 'user-1',
    org_id: str = 'org-alpha',
    roles: list[str] | None = None,
    exp_offset: int = 300,
    iss: str = 'https://auth.nodica.test',
    aud: str = 'nodica-api',
) -> dict[str, str]:
    now = int(time.time())
    payload = {
        'sub': sub,
        'org_id': org_id,
        'roles': ['learner'] if roles is None else roles,
        'exp': now + exp_offset,
        'iss': iss,
        'aud': aud,
    }
    return {'Authorization': f'Bearer {_make_jwt(payload)}'}


def test_jwt_status_reports_server_org_and_enterprise_auth() -> None:
    resp = client.get('/api/v1/agents/status', headers=_auth_header(org_id='org-alpha', roles=['developer']))
    assert resp.status_code == 200
    body = resp.json()
    assert body['company_scope'] == 'org-alpha'
    assert body['auth_mode'] == 'jwt'
    assert body['enterprise_authentication'] is True


def test_jwt_rejects_invalid_signature_expired_or_missing_claims() -> None:
    now = int(time.time())
    bad_sig = _make_jwt(
        {'sub': 'u1', 'org_id': 'org-a', 'roles': ['learner'], 'exp': now + 60, 'iss': 'https://auth.nodica.test', 'aud': 'nodica-api'},
        secret='wrong-secret',
    )
    assert client.get('/api/v1/agents/status', headers={'Authorization': f'Bearer {bad_sig}'}).status_code == 401

    alg_none = _make_jwt(
        {'sub': 'u1', 'org_id': 'org-a', 'roles': ['learner'], 'exp': now + 60, 'iss': 'https://auth.nodica.test', 'aud': 'nodica-api'},
        header={'alg': 'none', 'typ': 'JWT'},
    )
    assert client.get('/api/v1/agents/status', headers={'Authorization': f'Bearer {alg_none}'}).status_code == 401

    assert client.get('/api/v1/agents/status', headers=_auth_header(exp_offset=-10)).status_code == 401
    assert client.get('/api/v1/agents/status', headers=_auth_header(iss='https://evil.test')).status_code == 401
    assert client.get('/api/v1/agents/status', headers=_auth_header(aud='other-api')).status_code == 401

    no_org = _make_jwt({'sub': 'u1', 'roles': ['learner'], 'exp': now + 60, 'iss': 'https://auth.nodica.test', 'aud': 'nodica-api'})
    assert client.get('/api/v1/agents/status', headers={'Authorization': f'Bearer {no_org}'}).status_code == 401


def test_jwt_returns_503_if_server_secret_missing(monkeypatch) -> None:
    import app.auth.demo_guard as guard

    monkeypatch.setattr(guard, 'settings', replace(settings, demo_token='local-demo-token', jwt_secret=''))
    resp = client.get('/api/v1/agents/status', headers=_auth_header())
    assert resp.status_code == 503


def test_rbac_enforces_role_permissions() -> None:
    learner_headers = _auth_header(roles=['learner'])
    assert client.post('/api/v1/training/ask', headers=learner_headers, json={'question': 'Como solicito permisos?'}).status_code == 200
    assert client.post('/api/v1/reviews/scan', headers=learner_headers, json={'files': [{'path': 'a.py', 'content': 'pass'}]}).status_code == 403
    assert client.post('/api/v1/reviews/council', headers=learner_headers, json={'files': [{'path': 'a.py', 'content': 'pass'}]}).status_code == 403

    reviewer_headers = _auth_header(roles=['reviewer'])
    assert client.post('/api/v1/reviews/scan', headers=reviewer_headers, json={'files': [{'path': 'a.py', 'content': 'pass'}]}).status_code == 200
    assert client.post('/api/v1/training/ask', headers=reviewer_headers, json={'question': 'Como solicito permisos?'}).status_code == 403


def test_cross_tenant_session_and_document_isolation() -> None:
    alpha_headers = _auth_header(sub='alice', org_id='org-alpha', roles=['learner'])
    beta_headers = _auth_header(sub='bob', org_id='org-beta', roles=['learner'])

    alpha_resp = client.post('/api/v1/training/ask', headers=alpha_headers, json={'question': 'Como solicito permisos?'})
    assert alpha_resp.status_code == 200
    alpha_data = alpha_resp.json()
    # Non-demo org must NOT receive demo-only documents.
    assert alpha_data['citations'] == []
    assert alpha_data['policy_version'] == 'tenant-isolated-v1'

    # org-beta cannot hijack org-alpha's session_id.
    hijack = client.post(
        '/api/v1/training/ask',
        headers=beta_headers,
        json={'question': 'Continua', 'session_id': alpha_data['session_id']},
    )
    assert hijack.status_code == 404

    # Client cannot override tenant via request body.
    spoof = client.post(
        '/api/v1/training/ask',
        headers=beta_headers,
        json={'question': 'Como solicito permisos?', 'org_id': 'org-alpha'},
    )
    assert spoof.status_code == 422


def test_retrieve_sources_for_org_never_leaks_across_tenants() -> None:
    tenant_sources = {
        'org-alpha': [Source(id='alpha-1', title='Permisos Alpha', version='1.0', text='Politica de permisos exclusiva de Alpha.')],
        'org-beta': [Source(id='beta-1', title='Onboarding Beta', version='1.0', text='Guia exclusiva de Beta.')],
    }
    alpha_hits = retrieve_sources_for_org('permisos alpha', org_id='org-alpha', tenant_sources=tenant_sources)
    beta_hits = retrieve_sources_for_org('permisos alpha', org_id='org-beta', tenant_sources=tenant_sources)
    assert [s.id for s in alpha_hits] == ['alpha-1']
    assert beta_hits == []
