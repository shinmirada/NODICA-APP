> **HISTORICAL RECORD — NOT THE CURRENT MVP STATUS (December 5, 2026).** This document captures a prior phase or proposed architecture. For what is integrated today, use the [verified MVP status](CURRENT_MVP_STATUS.md). Planned controls and prior integration instructions must not be presented as shipped enterprise features.

# NÓDICA · Controlled integration and Phase 05 hardening

**Date:** December 2, 2026 · **Delivery:** clean merged working-tree ZIP, not a Git commit.

## Sources

1. Current Phase-04 work (`recuerdo zip donde quedamos .zip`): API, docs and starter web scaffold.
2. Teammate `feature/agents` snapshot (`NODICA-APP.zip`): JWT/RBAC foundation, provider resiliency, lexical tenant-aware document store, worker prototype and tests.
3. Advanced React UI from the team's original `hackathontos.zip` submission, not present in either branch snapshot. No `node_modules`, `dist` or `.git` are redistributed.

## Reviewed and fixed

- Outbound LLM requests now stop on *detectable* PII/credential patterns in both system and user messages. Training prompts with matching patterns are not added to demo memory. Corporate code reviews cannot forward detected sensitive material.
- In-process worker now reserves job identifiers before awaiting the handler; concurrent duplicate deliveries no longer run the same handler simultaneously. This is **not** durable multi-worker exactly-once processing.
- Per-tenant agent contexts do not inherit the demo company's operational rules. Trusted tenant policy management is not yet implemented.
- Production configuration fails closed when demo tokens, missing JWT signing/issuer/audience settings, or unapproved external models are detected. JWT HS256 is not OIDC/JWKS.
- An optional **synthetic-document laboratory** is gated by `NODICA_ENABLE_DEMO_KNOWLEDGE_API`, local environment, verified JWT and role permissions. It is off by default and stores only memory-resident lexical documents.

## Still pending

Real React↔FastAPI integration; OIDC/JWKS identity; production-grade multitenant persistence and encryption; semantic RAG; robust DLP; durable broker consumer/DLQ and transactional deduplication; real DeepSeek/Qwen provider tests and financial budgets; gateway/TLS deployment. Do not use real corporate data or claim security certification.

## Verification

See `docs/es/INTEGRACION_FASE05_RESULTADOS.md` and `docs/es/NODICA_Guia_Fusion_Y_Continuidad_v1.5.docx`. Run `python -m pytest -q` from `services/api` and `npm ci && npm run build` from `apps/web`. Git integration should happen on a dedicated branch after review; this ZIP deliberately has no `.git` metadata.
