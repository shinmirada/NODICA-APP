"""Idempotent background job consumer with controlled retries and DLQ routing.

Only resource references (JobEnvelope) are processed; never prompts, secrets, or raw code.
"""
from __future__ import annotations

from dataclasses import dataclass
import logging
from threading import RLock
from typing import Awaitable, Callable
from uuid import UUID

from pydantic import ValidationError

from app.messaging.contracts import JobEnvelope

logger = logging.getLogger('nodica.worker')

JobHandler = Callable[[JobEnvelope], Awaitable[None]]


@dataclass(frozen=True)
class DeliveryOutcome:
    action: str  # 'ack' | 'retry' | 'dlq'
    status: str  # 'completed' | 'duplicate_ignored' | 'requeued' | 'dead_lettered'
    job_id: UUID | None = None
    next_attempt: int | None = None
    reason: str | None = None


class IdempotentJobConsumer:
    """In-process duplicate guard; NOT durable/transactional idempotency across workers."""

    def __init__(self, handler: JobHandler, *, max_attempts: int = 3) -> None:
        self._handler = handler
        self._max_attempts = max_attempts
        self._completed: set[UUID] = set()
        self._in_flight: set[UUID] = set()
        self._dlq: list[tuple[bytes, str]] = []
        self._lock = RLock()

    @property
    def dlq_messages(self) -> list[tuple[bytes, str]]:
        with self._lock:
            return list(self._dlq)

    def _is_completed(self, job_id: UUID) -> bool:
        with self._lock:
            return job_id in self._completed

    def _mark_completed(self, job_id: UUID) -> None:
        with self._lock:
            self._completed.add(job_id)

    def _send_dlq(self, raw_payload: bytes, reason: str) -> None:
        with self._lock:
            self._dlq.append((raw_payload, reason))

    async def process_raw(self, raw_payload: bytes) -> DeliveryOutcome:
        try:
            envelope = JobEnvelope.model_validate_json(raw_payload)
        except (ValidationError, ValueError) as exc:
            self._send_dlq(raw_payload, 'invalid_envelope')
            logger.warning('worker_dlq reason=invalid_envelope')
            return DeliveryOutcome(action='dlq', status='dead_lettered', reason='invalid_envelope')

        # Claim under one lock BEFORE the first await. Concurrent deliveries of
        # the same job cannot both execute the handler in this process.
        with self._lock:
            if envelope.job_id in self._completed:
                return DeliveryOutcome(action='ack', status='duplicate_ignored', job_id=envelope.job_id)
            if envelope.job_id in self._in_flight:
                return DeliveryOutcome(action='retry', status='requeued',
                                       job_id=envelope.job_id, next_attempt=envelope.attempt,
                                       reason='job_in_progress')
            self._in_flight.add(envelope.job_id)
        try:
            await self._handler(envelope)
            self._mark_completed(envelope.job_id)
            logger.info('worker_completed job_id=%s kind=%s', envelope.job_id, envelope.kind.value)
            return DeliveryOutcome(action='ack', status='completed', job_id=envelope.job_id)
        except Exception as exc:
            if envelope.attempt < self._max_attempts:
                next_attempt = envelope.attempt + 1
                logger.warning('worker_retry job_id=%s next_attempt=%d', envelope.job_id, next_attempt)
                return DeliveryOutcome(
                    action='retry', status='requeued', job_id=envelope.job_id,
                    next_attempt=next_attempt, reason=type(exc).__name__,
                )
            self._send_dlq(raw_payload, 'max_attempts_exceeded')
            logger.error('worker_dlq job_id=%s reason=max_attempts_exceeded', envelope.job_id)
            return DeliveryOutcome(
                action='dlq', status='dead_lettered', job_id=envelope.job_id,
                reason='max_attempts_exceeded',
            )
        finally:
            with self._lock:
                self._in_flight.discard(envelope.job_id)
