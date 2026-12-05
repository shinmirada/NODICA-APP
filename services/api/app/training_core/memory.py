"""Bounded demo-only memory. NOT a multi-tenant persistent conversation database.
Sessions are scoped to server-owned demo organization, demo principal and role.
Production must replace this with authenticated per-user storage + ACL + encryption.
"""
from __future__ import annotations
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from threading import RLock
from uuid import uuid4


@dataclass
class Session:
    scope: tuple[str, str, str]
    expiry: datetime
    turns: list[tuple[str, str]] = field(default_factory=list)


class DemoTrainingMemory:
    def __init__(self, max_sessions: int = 50, ttl_minutes: int = 30):
        self.max_sessions = max_sessions
        self.ttl = timedelta(minutes=ttl_minutes)
        self._sessions: dict[str, Session] = {}
        self._lock = RLock()

    def open(self, scope: tuple[str, str, str], existing: str | None = None) -> str:
        with self._lock:
            now = datetime.now(timezone.utc)
            self._sessions = {key: entry for key, entry in self._sessions.items() if entry.expiry > now}
            if existing:
                entry = self._sessions.get(existing)
                if entry is None or entry.scope != scope:
                    raise KeyError('session_not_found')
                entry.expiry = now + self.ttl
                return existing
            if len(self._sessions) >= self.max_sessions:
                oldest = min(self._sessions, key=lambda key: self._sessions[key].expiry)
                del self._sessions[oldest]
            key = uuid4().hex
            self._sessions[key] = Session(scope=scope, expiry=now + self.ttl)
            return key

    def history(self, scope: tuple[str, str, str], session_id: str) -> list[dict[str, str]]:
        with self._lock:
            entry = self._sessions.get(session_id)
            if entry is None or entry.scope != scope or entry.expiry <= datetime.now(timezone.utc):
                raise KeyError('session_not_found')
            return [{'question': question, 'answer': answer} for question, answer in entry.turns[-3:]]

    def append(self, scope: tuple[str, str, str], session_id: str, question: str, answer: str) -> None:
        with self._lock:
            entry = self._sessions.get(session_id)
            if entry is None or entry.scope != scope or entry.expiry <= datetime.now(timezone.utc):
                raise KeyError('session_not_found')
            entry.turns.append((question[:420], answer[:540]))
            entry.turns = entry.turns[-3:]


memory = DemoTrainingMemory()
DEMO_SCOPE = ('demo-only', 'demo-principal', 'training')
