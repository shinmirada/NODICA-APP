# NÓDICA — Documentation index (English)

**Current verified MVP snapshot: December 5, 2026 · working integration commit `f7aaf65`.** This repository intentionally preserves historical design and phase records. Do **not** treat those older documents as the current list of implemented features.

## Read these first — current MVP

- [Current MVP implementation status and limitations](CURRENT_MVP_STATUS.md) — canonical functional scope, source data, APIs, validation, security boundaries and merge plan.
- [Judge demonstration guide](JUDGE_DEMO_GUIDE.md) — English/Spanish example questions, walkthrough, troubleshooting and the human-review limitation.
- [Root README](../../README.md) and [Frontend README](../../apps/web/README.md) and [API README](../../services/api/README.md) — local setup and integration boundaries.
- [Spanish documentation index](../es/README.md).

## Historical design and phase references (kept for traceability)

| Document | Classification |
| --- | --- |
| [Technical architecture v1.3](NODICA_Technical_Architecture_EN.md) / [Word](NODICA_Technical_Architecture_EN.docx) | November design and roadmap; not current deployed state |
| [UI/UX design system v1.3](NODICA_UIUX_Design_System_EN.md) / [Word](NODICA_UIUX_Design_System_EN.docx) | Visual specification; implemented features must be checked against current source |
| [v1.3 implementation status](NODICA_Implementation_Status_EN.md) | Earlier branch-by-branch snapshot, superseded |
| [Phase 03 agent backend](PHASE_03_AGENT_BACKEND.md) and [Phase 04 service boundaries](PHASE_04_TRAINING_CORE_AND_SERVICE_BOUNDARIES.md) | Evolution and architectural intentions |
| [Phase 05 hardening report (December 2)](INTEGRATION_PHASE05_STATUS.md) | Integration history; predates live React–FastAPI and bilingual changes |
| [Context delegation design](AGENT_CONTEXT_DELEGATION_CONTRACT.md) | Agent-scope architecture, not security certification |
| [v1.3 safe documentation update instructions](SAFE_DOCUMENTATION_UPDATE_EN.md) | Historical contributor workflow; current branch is integration/nodica-v1.5 |

Some **Word documents remain intentionally unmodified historical snapshots**. Read their original dates/revision numbers; do not quote them as evidence that React is still disconnected or that planned enterprise controls are operational. The current status and live source tree are authoritative.
