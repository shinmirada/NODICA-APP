# Infrastructure / Infraestructura

`compose.yaml` at repository root runs only the development web/API baseline. PostgreSQL, pgvector, Redis, RQ, model adapters and security scanning are intentionally **not** provisioned yet. Add them as tested changes with secrets handled outside version control.

The development containers use exposed ports and are **not** hardened for public deployment. For production, define authentication, reverse proxy/TLS, migration discipline, data retention, observability and tenant tests first.
