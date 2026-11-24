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
    tokens = {w for w in re.findall(r'[\wáéíóúñ]{3,}', question.lower()) if w not in _STOP}
    scored = []
    for source in demo_company().sources:
        haystack = f'{source.title} {source.text}'.lower()
        score = sum(1 for token in tokens if token in haystack)
        if score:
            scored.append((score, source))
    scored.sort(key=lambda pair: (-pair[0], pair[1].id))
    return [source for _, source in scored[:limit]]
