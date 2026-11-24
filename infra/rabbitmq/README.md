# Mensajería opcional — RabbitMQ

Decisión: monolito modular FastAPI ahora; mensajes solo para tareas largas
(ingesta, auditoría extensa). Las conversaciones entre Core y auditores son llamadas
internas tipadas y acotadas, no mensajes de broker.

El `compose.rabbitmq.dev.yml` levanta un broker de **laboratorio** con consola
local; no usarlo públicamente. Nunca publicar código, prompts, historial ni claves
en el evento: solo `resource_ref` sintético + identificadores.

Antes de producción: secretos gestionados, TLS, permisos por cola/vhost, DLQ,
idempotencia y confirmaciones, aislamiento tenant y métricas.
