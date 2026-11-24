"""Optional RabbitMQ publisher stub. Not wired to HTTP endpoints yet.
Production requires auth, idempotency, consumer ACL, DLQ and observability.
"""
from urllib.parse import urlparse
from app.core.config import settings
from app.messaging.contracts import JobEnvelope

async def publish_demo_job(amqp_url: str, job: JobEnvelope) -> None:
    parsed = urlparse(amqp_url)
    local_dev = (settings.environment == 'development' and parsed.scheme == 'amqp'
                 and parsed.hostname in {'localhost', '127.0.0.1'} and parsed.port in {None, 5672})
    tls = parsed.scheme == 'amqps' and bool(parsed.hostname)
    if not (local_dev or tls) or parsed.fragment or parsed.query:
        raise ValueError('Use amqps:// or amqp://localhost only for local development.')
    try:
        import aio_pika
    except ImportError as exc:
        raise RuntimeError('Install nodica-api[messaging] to enable RabbitMQ.') from exc
    conn = await aio_pika.connect_robust(amqp_url, timeout=5)
    try:
        channel = await conn.channel(publisher_confirms=True)
        queue = await channel.declare_queue('nodica.demo.jobs.v1', durable=True)
        await channel.default_exchange.publish(
            aio_pika.Message(body=job.model_dump_json().encode('utf-8'),
                             delivery_mode=aio_pika.DeliveryMode.PERSISTENT,
                             message_id=str(job.job_id),content_type='application/json'),
            routing_key=queue.name,mandatory=True,
        )
    finally:
        await conn.close()
