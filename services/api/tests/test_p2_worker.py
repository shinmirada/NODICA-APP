"""P2 worker tests: idempotency by job_id, bounded retries, and DLQ routing."""
from uuid import uuid4

import pytest

from app.messaging.contracts import JobEnvelope, JobType
from app.messaging.worker import IdempotentJobConsumer


def _envelope_bytes(*, job_id=None, attempt: int = 0) -> bytes:
    env = JobEnvelope(
        job_id=job_id or uuid4(),
        correlation_id=uuid4(),
        kind=JobType.ingest_demo_document,
        resource_ref='demo:onboarding_v1',
        attempt=attempt,
    )
    return env.model_dump_json().encode('utf-8')


@pytest.mark.asyncio
async def test_worker_idempotency_prevents_duplicate_execution() -> None:
    executed: list[str] = []

    async def handler(env: JobEnvelope) -> None:
        executed.append(str(env.job_id))

    consumer = IdempotentJobConsumer(handler)
    jid = uuid4()
    raw = _envelope_bytes(job_id=jid)

    first = await consumer.process_raw(raw)
    second = await consumer.process_raw(raw)

    assert first.action == 'ack' and first.status == 'completed'
    assert second.action == 'ack' and second.status == 'duplicate_ignored'
    assert len(executed) == 1


@pytest.mark.asyncio
async def test_worker_retries_then_routes_to_dlq_on_exhaustion() -> None:
    async def failing_handler(env: JobEnvelope) -> None:
        raise RuntimeError('transient_failure')

    consumer = IdempotentJobConsumer(failing_handler, max_attempts=3)
    jid = uuid4()

    retry_outcome = await consumer.process_raw(_envelope_bytes(job_id=jid, attempt=0))
    assert retry_outcome.action == 'retry'
    assert retry_outcome.next_attempt == 1
    assert consumer.dlq_messages == []

    dlq_outcome = await consumer.process_raw(_envelope_bytes(job_id=jid, attempt=3))
    assert dlq_outcome.action == 'dlq'
    assert dlq_outcome.status == 'dead_lettered'
    assert len(consumer.dlq_messages) == 1


@pytest.mark.asyncio
async def test_worker_routes_malformed_payload_to_dlq() -> None:
    async def noop(env: JobEnvelope) -> None:
        return None

    consumer = IdempotentJobConsumer(noop)
    outcome = await consumer.process_raw(b'{"unexpected": "prompt_injection"}')
    assert outcome.action == 'dlq'
    assert outcome.reason == 'invalid_envelope'
    assert len(consumer.dlq_messages) == 1
