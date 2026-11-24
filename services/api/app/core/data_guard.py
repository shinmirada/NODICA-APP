"""Conservative demo egress heuristics; not a DLP/PII classifier.
Any detected suspect credential blocks external LLM requests. No guarantee for all secrets.
"""
import re

_SUSPICIOUS = (
    re.compile(r'(?i)\b(?:password|passwd|api[_-]?key|secret[_-]?key|access[_-]?token)\s*[:=]\s*[\x22\x27]?[^\s\x22\x27]{8,}'),
    re.compile(r'\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16})\b'),
)


def possible_credential(text: str) -> bool:
    return any(pattern.search(text) for pattern in _SUSPICIOUS)
