"""Read-only, server-side synthetic context. No endpoint can overwrite this file."""
import json
import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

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


_STOP = {'como', 'para', 'con', 'una', 'por', 'los', 'las', 'the', 'and', 'you', 'que', 'del', 'al', 'de', 'en', 'es', 'un', 'se', 'si', 'a'}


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

    tokens = {w for w in re.findall(r'[\wáéíóúñ]{3,}', question.lower()) if w not in _STOP}
    scored = []
    for source in candidates:
        haystack = f'{source.title} {source.text}'.lower()
        score = sum(1 for token in tokens if token in haystack)
        if score:
            scored.append((score, source))
    scored.sort(key=lambda pair: (-pair[0], pair[1].id))
    return [source for _, source in scored[:limit]]
