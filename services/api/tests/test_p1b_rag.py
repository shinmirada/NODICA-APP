"""P1-B secure RAG tests: validated ingestion, pre-retrieval ACL, versioning, and cross-tenant isolation."""
import time
from dataclasses import replace

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.retrieval.store import DocumentValidationError, tenant_document_store
from tests.test_p0a_auth_acl import _make_jwt

client = TestClient(app)
JWT_SECRET = 'test-only-hs256-secret-key-32-bytes!'


@pytest.fixture(autouse=True)
def rag_env(monkeypatch):
    import app.auth.demo_guard as guard

    monkeypatch.setattr(
        guard,
        'settings',
        replace(settings, demo_token='local-demo', jwt_secret=JWT_SECRET, jwt_issuer='https://auth.nodica.test', jwt_audience='nodica-api'),
    )
    tenant_document_store.clear()
    yield
    tenant_document_store.clear()


def _jwt_headers(org_id: str, roles: list[str]) -> dict[str, str]:
    token = _make_jwt(
        {
            'sub': f'user-{org_id}',
            'org_id': org_id,
            'roles': roles,
            'exp': int(time.time()) + 300,
            'iss': 'https://auth.nodica.test',
            'aud': 'nodica-api',
        },
        secret=JWT_SECRET,
    )
    return {'Authorization': f'Bearer {token}'}


def test_ingest_rejects_unsafe_type_oversize_or_secrets() -> None:
    with pytest.raises(DocumentValidationError):
        tenant_document_store.ingest(
            org_id='org-a', doc_id='d1', title='Bad type', version='1.0',
            text='hello', content_type='application/x-executable',
        )
    with pytest.raises(DocumentValidationError):
        tenant_document_store.ingest(
            org_id='org-a', doc_id='d2', title='Too big', version='1.0',
            text='a' * 50001, content_type='text/plain',
        )
    with pytest.raises(DocumentValidationError):
        tenant_document_store.ingest(
            org_id='org-a', doc_id='d3', title='Secret leak', version='1.0',
            text='api_key = "sk-1234567890abcdefghijklmnop"', content_type='text/markdown',
        )


def test_acl_and_version_retirement_across_organizations() -> None:
    tenant_document_store.ingest(
        org_id='org-alpha', doc_id='alpha-guide', title='Guia Alpha', version='1.0',
        text='Procedimiento de despliegue Alpha para desarrolladores.',
        allowed_roles={'learner', 'developer'},
    )
    tenant_document_store.ingest(
        org_id='org-alpha', doc_id='alpha-admin', title='Secretos Admin Alpha', version='1.0',
        text='Procedimiento de despliegue restringido a administradores.',
        allowed_roles={'admin'},
    )
    tenant_document_store.ingest(
        org_id='org-beta', doc_id='beta-guide', title='Guia Beta', version='2.0',
        text='Politica de despliegue exclusiva de Beta.',
        allowed_roles={'learner'},
    )

    # Learner in org-alpha sees alpha-guide, NOT alpha-admin and NOT beta-guide.
    resp = client.post(
        '/api/v1/training/ask',
        headers=_jwt_headers('org-alpha', ['learner']),
        json={'question': 'Cual es el procedimiento de despliegue?'},
    )
    assert resp.status_code == 200
    citations = resp.json()['citations']
    assert [c['id'] for c in citations] == ['alpha-guide']
    assert citations[0]['version'] == '1.0'

    # Learner in org-beta never sees org-alpha documents.
    beta_resp = client.post(
        '/api/v1/training/ask',
        headers=_jwt_headers('org-beta', ['learner']),
        json={'question': 'Cual es el procedimiento de despliegue?'},
    )
    assert [c['id'] for c in beta_resp.json()['citations']] == ['beta-guide']

    # Retiring alpha-guide 1.0 removes it from retrieval.
    assert tenant_document_store.retire(org_id='org-alpha', doc_id='alpha-guide', version='1.0') is True
    after_retire = client.post(
        '/api/v1/training/ask',
        headers=_jwt_headers('org-alpha', ['learner']),
        json={'question': 'Cual es el procedimiento de despliegue?'},
    )
    assert after_retire.json()['citations'] == []
