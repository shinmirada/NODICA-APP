# NÓDICA Worker — fase de preparación

La ejecución asíncrona de trabajos largos está **diseñada, no implementada**. El API local
NO depende de RabbitMQ. Los contratos versionados están en
`services/api/app/messaging/contracts.py`.

Para el compañero responsable de integraciones:
1. Implementar consumidor RabbitMQ independiente con `aio-pika`, credenciales de menor privilegio y TLS para producción.
2. Validar `JobEnvelope`, resolver `resource_ref` desde almacenamiento autorizado en el tenant, nunca ejecutar el payload del broker.
3. Idempotencia en base de datos por `job_id`; estados `queued/running/done/failed`.
4. Ack solo tras confirmar resultado; reintentos limitados, DLQ, timeouts y publisher confirms.
5. Implementar test de reentrega duplicada y recuperación de caída del consumidor.

No describir los puntos anteriores como ya implementados.
