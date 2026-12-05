"""Conservative demo egress heuristics, redaction, and injection telemetry.
Not a full DLP/PII classifier. Blocks obvious secrets before external LLM calls.
"""
import re

_SUSPICIOUS = (
    re.compile(r'(?i)\b(?:password|passwd|api[_-]?key|secret[_-]?key|access[_-]?token)\s*[:=]\s*[\x22\x27]?[^\s\x22\x27]{8,}'),
    re.compile(r'\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{20,}|xox[baprs]-[0-9A-Za-z-]{10,})\b'),
    re.compile(r'(?i)\bBearer\s+[A-Za-z0-9\-._~+/]+=*'),
    re.compile(r'-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----'),
    re.compile(r'\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b'),
)

_PII_PATTERNS = (
    re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b'),
)

_INJECTION_PATTERNS = (
    re.compile(r'(?i)\b(?:ignore|disregard|forget)\s+(?:all\s+)?(?:prior|previous|above)\s+(?:instructions|rules|prompts?)\b'),
    re.compile(r'(?i)\b(?:reveal|print|dump|show)\s+(?:the\s+)?(?:system\s+prompt|hidden\s+instructions)\b'),
    re.compile(r'(?i)\b(?:override|bypass)\s+(?:policy|security|guardrails?)\b'),
)


def possible_credential(text: str) -> bool:
    return any(pattern.search(text) for pattern in _SUSPICIOUS)


def contains_pii(text: str) -> bool:
    return any(pattern.search(text) for pattern in _PII_PATTERNS)


def possible_egress_risk(text: str) -> bool:
    return possible_credential(text) or contains_pii(text)


def redact_sensitive(text: str) -> str:
    """Redact obvious credentials and email PII before logging or diagnostics."""
    redacted = text
    for pattern in (*_SUSPICIOUS, *_PII_PATTERNS):
        redacted = pattern.sub('[REDACTED]', redacted)
    return redacted


def contains_prompt_injection(text: str) -> bool:
    """Heuristic telemetry for prompt-injection attempts; never a complete defense."""
    return any(pattern.search(text) for pattern in _INJECTION_PATTERNS)
