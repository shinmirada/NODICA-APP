"""Tenant-isolated, ACL-filtered, versioned document store for safe RAG foundation.

No code execution on ingested content. ACL and org_id filtering ALWAYS run
before scoring or returning passages.
"""
from __future__ import annotations

from dataclasses import dataclass, field
import re
from threading import RLock

from app.core.data_guard import possible_egress_risk

ALLOWED_CONTENT_TYPES = frozenset({'text/plain', 'text/markdown', 'application/json'})
MAX_DOCUMENT_BYTES = 50_000
_STOP = {
    'como', 'para', 'con', 'una', 'por', 'los', 'las', 'the', 'and',
    'you', 'que', 'del', 'al', 'de', 'en', 'es', 'un', 'se', 'si', 'a',
}


class DocumentValidationError(ValueError):
    """Raised when an ingested document violates size, type, or safety rules."""


@dataclass(frozen=True)
class IndexedDocument:
    org_id: str
    doc_id: str
    title: str
    version: str
    text: str
    content_type: str = 'text/plain'
    allowed_roles: frozenset[str] = field(default_factory=frozenset)
    active: bool = True


class TenantDocumentStore:
    """In-memory tenant-scoped document index with pre-retrieval ACL filtering."""

    def __init__(self) -> None:
        self._docs: dict[tuple[str, str, str], IndexedDocument] = {}
        self._lock = RLock()

    def ingest(
        self,
        *,
        org_id: str,
        doc_id: str,
        title: str,
        version: str,
        text: str,
        content_type: str = 'text/plain',
        allowed_roles: set[str] | frozenset[str] | None = None,
    ) -> IndexedDocument:
        if not org_id.strip() or not doc_id.strip() or not title.strip() or not version.strip():
            raise DocumentValidationError('Missing required document metadata.')
        if content_type not in ALLOWED_CONTENT_TYPES:
            raise DocumentValidationError('Unsupported document content type.')
        raw_bytes = text.encode('utf-8')
        if not raw_bytes or len(raw_bytes) > MAX_DOCUMENT_BYTES:
            raise DocumentValidationError('Document size out of allowed bounds.')
        if possible_egress_risk(text) or possible_egress_risk(title) or possible_egress_risk(doc_id):
            raise DocumentValidationError('Document contains potential credential or personal data; ingestion rejected.')

        doc = IndexedDocument(
            org_id=org_id.strip(),
            doc_id=doc_id.strip(),
            title=title.strip(),
            version=version.strip(),
            text=text,
            content_type=content_type,
            allowed_roles=frozenset(allowed_roles or ()),
            active=True,
        )
        with self._lock:
            key = (doc.org_id, doc.doc_id, doc.version)
            if key in self._docs:
                raise DocumentValidationError('Version already exists; publish a new version.')
            if len(self._docs) >= 1000:
                raise DocumentValidationError('Demo document capacity reached.')
            self._docs[key] = doc
        return doc

    def retire(self, *, org_id: str, doc_id: str, version: str) -> bool:
        key = (org_id.strip(), doc_id.strip(), version.strip())
        with self._lock:
            existing = self._docs.get(key)
            if existing is None:
                return False
            self._docs[key] = IndexedDocument(
                org_id=existing.org_id,
                doc_id=existing.doc_id,
                title=existing.title,
                version=existing.version,
                text=existing.text,
                content_type=existing.content_type,
                allowed_roles=existing.allowed_roles,
                active=False,
            )
            return True

    def search(
        self,
        query: str,
        *,
        org_id: str,
        roles: frozenset[str] | set[str] | None = None,
        limit: int = 2,
    ) -> list[IndexedDocument]:
        if not org_id.strip():
            return []
        effective_roles = frozenset(roles or ())
        with self._lock:
            # Pre-retrieval ACL filter: tenant + active + role match BEFORE any scoring.
            authorized = [
                doc for doc in self._docs.values()
                if doc.org_id == org_id
                and doc.active
                and (not doc.allowed_roles or bool(doc.allowed_roles & effective_roles))
            ]

        tokens = {w for w in re.findall(r'[\wáéíóúñ]{3,}', query.lower()) if w not in _STOP}
        if not tokens:
            return []
        scored: list[tuple[int, IndexedDocument]] = []
        for doc in authorized:
            haystack = f'{doc.title} {doc.text}'.lower()
            score = sum(1 for token in tokens if token in haystack)
            if score:
                scored.append((score, doc))
        scored.sort(key=lambda pair: (-pair[0], pair[1].doc_id, pair[1].version))
        return [doc for _, doc in scored[:limit]]

    def clear(self) -> None:
        with self._lock:
            self._docs.clear()


tenant_document_store = TenantDocumentStore()
