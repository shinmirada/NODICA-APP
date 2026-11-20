# Async workers / Trabajos en segundo plano

Future service for authorized long-running review and ingestion jobs (Redis/RQ proposed). No worker process, queue or execution sandbox is shipped in this starter. Any eventual worker must enforce per-organization authorization, quotas, timeouts and audit trails.
