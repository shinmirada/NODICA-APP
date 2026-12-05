"""Read-only, server-side synthetic context. No endpoint can overwrite this file."""
import json
import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from unicodedata import combining, normalize

from pydantic import BaseModel, ConfigDict, Field


class Source(BaseModel):
    model_config = ConfigDict(extra='forbid')
    id: str
    title: str
    version: str
    text: str


class DemoCompany(BaseModel):
    model_config = ConfigDict(extra='forbid')
    organization_id: str
    organization_name: str
    policy_version: str
    classification: str
    operational_rules: list[str]
    sources: list[Source]


@lru_cache(maxsize=1)
def demo_company() -> DemoCompany:
    path = Path(__file__).with_name('demo.json')
    return DemoCompany.model_validate(json.loads(path.read_text(encoding='utf-8')))


_STOP = {
    'como', 'para', 'con', 'una', 'por', 'los', 'las', 'the', 'and', 'you',
    'que', 'del', 'al', 'de', 'en', 'es', 'un', 'se', 'si', 'a', 'me', 'mis',
    'tus', 'su', 'sus', 'puedo', 'puede', 'debo', 'debe', 'deben', 'hacer',
    'how', 'what', 'which', 'where', 'when', 'who', 'why', 'should',
    'could', 'would', 'does', 'with', 'using', 'only', 'from', 'this',
    'that', 'their', 'your', 'please', 'can', 'have', 'about', 'into',
    'new', 'empleado', 'empleados', 'employee', 'employees', 'empresa',
    'company', 'business', 'horizonte', 'labs', 'fuente', 'fuentes',
    'source', 'sources', 'reference', 'references', 'documento',
    'documentos', 'document', 'documents',
}

# Bounded vocabulary for the synthetic demo documents, not a semantic retriever.
# Treat Spanish spelling/inflection and common English terminology as the same
# *retrieval terms*, without translating or changing source evidence.
_DEMO_EQUIVALENTS = {
    'permiso': 'permission', 'permisos': 'permission',
    'permission': 'permission', 'permissions': 'permission',
    'solicito': 'request', 'solicita': 'request', 'solicitar': 'request',
    'solicitud': 'request', 'request': 'request', 'requests': 'request',
    'requested': 'request', 'minimo': 'minimum', 'minimos': 'minimum',
    'minima': 'minimum', 'minimas': 'minimum', 'minimum': 'minimum',
    'minimal': 'minimum', 'menor': 'minimum', 'least': 'minimum',
    'acceso': 'access', 'accesos': 'access', 'access': 'access',
    'revision': 'review', 'revisiones': 'review', 'revisar': 'review',
    'auditar': 'review', 'auditoria': 'review', 'auditorias': 'review',
    'review': 'review', 'reviews': 'review', 'audit': 'review',
    'audits': 'review', 'auditing': 'review',
    'codigo': 'code', 'code': 'code',
    'politica': 'policy', 'politicas': 'policy',
    'policy': 'policy', 'policies': 'policy',
    'seguro': 'security', 'segura': 'security', 'seguridad': 'security',
    'secure': 'security', 'security': 'security',
    'prueba': 'test', 'pruebas': 'test',
    'test': 'test', 'tests': 'test', 'testing': 'test',
    'evidencia': 'evidence', 'evidencias': 'evidence',
    'evidence': 'evidence',
    'aprobacion': 'approval', 'aprobaciones': 'approval',
    'approval': 'approval', 'approved': 'approval',
    'contrasena': 'password', 'contrasenas': 'password',
    'credencial': 'password', 'credenciales': 'password',
    'password': 'password', 'passwords': 'password',
    'credential': 'password', 'credentials': 'password',
    'capacitacion': 'training', 'training': 'training',
    'compartir': 'share', 'compartas': 'share', 'share': 'share',
    'sharing': 'share',
}


def _demo_terms(value: str) -> set[str]:
    decomposed = normalize('NFKD', value.casefold())
    plain = ''.join(char for char in decomposed if not combining(char))
    return {
        _DEMO_EQUIVALENTS.get(word, word)
        for word in re.findall(r'[a-z0-9]{3,}', plain)
        if word not in _STOP
    }


def retrieve_demo_sources(question: str, limit: int = 2) -> list[Source]:
    """Deterministic demo retrieval. Not embeddings, vector search, or true RAG."""
    return retrieve_sources_for_org(question, org_id=demo_company().organization_id, limit=limit)


def approved_rules_for_org(org_id: str) -> list[str]:
    """Only the synthetic demo tenant has server-approved operational rules.

    Real tenant policies require an authenticated administration and approval path.
    Never silently reuse another tenant's rules.
    """
    if org_id == demo_company().organization_id:
        return list(demo_company().operational_rules)
    return []


def policy_version_for_org(org_id: str) -> str:
    if org_id == demo_company().organization_id:
        return demo_company().policy_version
    return 'tenant-isolated-v1'


def retrieve_sources_for_org(
    question: str,
    org_id: str,
    limit: int = 2,
    tenant_sources: dict[str, list[Source]] | None = None,
    roles: frozenset[str] | set[str] | None = None,
) -> list[Source]:
    """Retrieve sources strictly scoped to org_id and roles. Never leaks demo or other tenant sources."""
    if not org_id:
        return []
    if org_id == demo_company().organization_id:
        candidates = demo_company().sources
    elif tenant_sources is not None:
        candidates = tenant_sources.get(org_id, [])
    else:
        from app.retrieval.store import tenant_document_store

        hits = tenant_document_store.search(question, org_id=org_id, roles=roles, limit=limit)
        return [Source(id=d.doc_id, title=d.title, version=d.version, text=d.text) for d in hits]

    tokens = _demo_terms(question)
    if not tokens:
        return []
    # Domain-specific terms may be enough for short queries, but broad requests
    # must match more than one term to avoid accidental policy matches.
    topic_terms = {'permission', 'review', 'code', 'password', 'security', 'test', 'evidence', 'training', 'access'}
    scored = []
    for source in candidates:
        source_tokens = _demo_terms(f'{source.title} {source.text}')
        matches = tokens & source_tokens
        score = len(matches)
        if score >= 2 or (score == 1 and len(tokens) <= 3 and bool(matches & topic_terms)):
            scored.append((score, source))
    scored.sort(key=lambda pair: (-pair[0], pair[1].id))
    return [source for _, source in scored[:limit]]
