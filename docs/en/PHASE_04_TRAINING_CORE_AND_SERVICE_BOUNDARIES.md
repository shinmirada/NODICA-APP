> **HISTORICAL RECORD — NOT THE CURRENT MVP STATUS (December 5, 2026).** This document captures a prior phase or proposed architecture. For what is integrated today, use the [verified MVP status](CURRENT_MVP_STATUS.md). Planned controls and prior integration instructions must not be presented as shipped enterprise features.

# NÓDICA Phase 04 — Independent Learning Core and service boundaries

**Implemented demo:** learning core with its own prompt, curriculum, provider `NODICA_TRAINING_*`, bounded ephemeral training-session memory and approved-source lexical retrieval. Its optional typed `/training/delegate-review` routes an explicitly requested code-review job to NÓDICA Code Core, never transfers the internal conversations or system prompts. Code Core orchestrates independent security and quality reviewers and requires human confirmation.

**Topology choice:** a **modular FastAPI monolith** for the MVP. The eventual API Gateway (TLS/OIDC/rate limits), isolated workers and RabbitMQ are planned. RabbitMQ is appropriate for longer jobs (document indexing, large repository review), not each interactive agent exchange. This package includes typed event schemas, an optional publisher and development compose file; **no production consumer or operational queue is implemented**.

**Data protection:** server-controlled policies, explicit outbound opt-in for synthetic content, read-only scan, bounded delegated excerpts, verified line references, forbidden client-provided system instructions, and no agent-controlled shell. However, current demo-token access and single shared principal are **not** enterprise identity or tenant isolation. No real code or employee records may be processed yet. Prompt injection cannot be fully solved through prompting alone.

**Team handoff:** A develops learning UX, course logic, Core workflows and frontend contracts; B implements OIDC, tenant ACL, provider quotas/failover and cost accounting, real authorized RAG, red-team checks, an idempotent RabbitMQ consumer with dead-letter handling, observability, reverse proxy and infrastructure hardening. Run the local tests before integration. See `README_FASE04.md` and the Spanish Word handoff.
