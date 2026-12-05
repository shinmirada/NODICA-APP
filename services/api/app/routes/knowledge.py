"""Opt-in SYNTHETIC-ONLY knowledge API, for local training demonstrations.

No upload of production materials, no persistent storage, no semantic RAG.
Client-provided tenant IDs or policies are intentionally not accepted.
"""
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from app.auth.demo_guard import require_permission
from app.core.config import settings
from app.retrieval.store import DocumentValidationError, tenant_document_store
from app.tenants.acl import PrincipalContext


class StrictRequest(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)


class DemoDocumentIn(StrictRequest):
    doc_id: str = Field(pattern=r'^[a-z0-9_-]{1,60}$')
    version: str = Field(pattern=r'^[a-zA-Z0-9._-]{1,24}$')
    title: str = Field(min_length=3, max_length=120)
    text: str = Field(min_length=10, max_length=15000)
    content_type: str = Field(default='text/plain')
    allowed_roles: set[str] = Field(min_length=1)
    synthetic_data_confirmed: bool


class DemoRetireIn(StrictRequest):
    doc_id: str = Field(pattern=r'^[a-z0-9_-]{1,60}$')
    version: str = Field(pattern=r'^[a-zA-Z0-9._-]{1,24}$')


router = APIRouter(prefix='/api/v1/knowledge', tags=['synthetic knowledge laboratory'])


def _require_local_lab(principal: PrincipalContext) -> None:
    if not settings.enable_demo_knowledge_api or settings.environment not in {'development', 'test'}:
        raise HTTPException(status_code=404, detail='Knowledge laboratory disabled.')
    if principal.auth_mode != 'jwt':
        raise HTTPException(status_code=403, detail='This laboratory requires an authenticated JWT principal.')


@router.post('/documents', status_code=201)
def ingest_demo_document(
    request: DemoDocumentIn,
    principal: Annotated[PrincipalContext, Depends(require_permission('knowledge:write'))],
) -> dict:
    _require_local_lab(principal)
    if not request.synthetic_data_confirmed:
        raise HTTPException(status_code=422, detail='Synthetic-data confirmation required.')
    if not request.allowed_roles <= {'learner', 'developer', 'reviewer', 'admin'}:
        raise HTTPException(status_code=422, detail='Invalid authorized role.')
    try:
        doc = tenant_document_store.ingest(
            org_id=principal.org_id, doc_id=request.doc_id, version=request.version,
            title=request.title, text=request.text, content_type=request.content_type,
            allowed_roles=request.allowed_roles,
        )
    except DocumentValidationError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from None
    return {'doc_id': doc.doc_id, 'version': doc.version, 'org_scope': principal.org_id,
            'persisted': False, 'mode': 'synthetic_memory_only'}


@router.get('/search')
def search_demo_documents(
    principal: Annotated[PrincipalContext, Depends(require_permission('knowledge:read'))],
    q: Annotated[str, Query(min_length=3, max_length=300)],
) -> dict:
    _require_local_lab(principal)
    matches = tenant_document_store.search(q, org_id=principal.org_id, roles=principal.roles, limit=5)
    return {'mode': 'lexical_demo', 'org_scope': principal.org_id,
            'matches': [
                {'doc_id': doc.doc_id, 'title': doc.title, 'version': doc.version,
                 'snippet': doc.text[:500]}
                for doc in matches
            ]}


@router.post('/retire')
def retire_demo_document(
    request: DemoRetireIn,
    principal: Annotated[PrincipalContext, Depends(require_permission('knowledge:write'))],
) -> dict:
    _require_local_lab(principal)
    retired = tenant_document_store.retire(
        org_id=principal.org_id, doc_id=request.doc_id, version=request.version,
    )
    if not retired:
        raise HTTPException(status_code=404, detail='Document version not found.')
    return {'retired': True, 'org_scope': principal.org_id}
