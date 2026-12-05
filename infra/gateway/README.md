# API Gateway — contrato de diseño

**Actual:** FastAPI sirve `/api/v1/*` internamente con guard de token de laboratorio.
**Futuro:** reverse proxy dedicado (Caddy/Traefik/NGINX) + TLS, identidad OIDC,
rate limiting, logs sin secretos, WAF según despliegue y rutas `/api/v1/training/*`,
`/api/v1/reviews/*`, `/api/v1/agents/*`. No se implementa despliegue productivo
ni se expone RabbitMQ directamente al navegador.

El gateway no decide qué agente puede cambiar políticas. Las ACL se aplican
también dentro de cada servicio; jamás confiar solo en el proxy.
