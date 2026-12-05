> **HISTORICAL RECORD — NOT THE CURRENT MVP STATUS (December 5, 2026).** This document captures a prior phase or proposed architecture. For what is integrated today, use the [verified MVP status](CURRENT_MVP_STATUS.md). Planned controls and prior integration instructions must not be presented as shipped enterprise features.

> **Update:** this historical v1.3 status predates the December local integration. See [INTEGRATION_PHASE05_STATUS.md](INTEGRATION_PHASE05_STATUS.md) for tested integrated code. No GitHub merge is implied.

# NÓDICA | Implementation status and contracts — revision 1.3

**Snapshot: November 23, 2026.** External-facing documentation. This distinguishes confirmed build results, delivered-but-not-necessarily-merged files, and future work; it does not claim that all components have landed on `main`.

## 1. Branch and delivery status

| Area | Location | Evidence | Not yet available |
|---|---|---|---|
| Monorepo starter | `main` starter snapshot | Directory structure, ES/EN specifications, API `/health`, React starter | End-to-end application |
| Advanced UI | `feature/frontend`, commit `40875f6` | React 19 / TypeScript / Vite 6; the team reported a successful production build and local demo routes | Real authentication, API calls, AI models and security scans |
| Phase 04 backend | Phase 04 ZIP intended for `feature/backend` | Python/FastAPI code, isolated roles, local tests, contracts | ZIP delivery is **not evidence of a remote commit or deployment** |
| Full-stack integration | Planned | Typed contracts prepared | React ↔ FastAPI wiring, secure sessions, E2E tests |

## 2. Two independent cores and two specialist reviewers

![Independent agents](media/nodica_agents_phase04_en.png)

**Learning Core** owns pedagogical instructions (`training_core/prompts/training.md`), demo curriculum, a separately configured `training` provider and bounded in-process session memory (up to 3 prior turns; 30-minute TTL; max 50 sessions). Retrieval is **lexical** over approved synthetic material: no vector RAG or model weight training is currently implemented.

**Code Core** orchestrates technical reviews and delegates only to specialists selected through trusted server-side dispatch rules. It receives bounded, validated claims and static evidence, not whole reviewer histories. It makes no guarantee that scanned code is vulnerability-free.

**Security and quality auditors** each have their own prompt, fresh per-invocation context, narrow task objective and bounded file/line excerpts. A model's finding is a hypothesis until supporting evidence and a human review confirm it.

**Explicit handoff:** `POST /api/v1/training/delegate-review` accepts a typed request from the training workflow and returns a bounded Code Core result. It does not copy the training conversation, private system instructions, model credentials or specialist histories. Retrieved document text cannot authorize this operation.

## 3. Available phase 04 demo endpoints

| Endpoint | Description | Limitation |
|---|---|---|
| `GET /api/v1/health` | Basic service health | Public |
| `GET /api/v1/agents/status` | Safe capability summary | Demo token required |
| `POST /api/v1/training/ask` | Learning conversation and plan | Ephemeral, synthetic data |
| `POST /api/v1/training/delegate-review` | Explicit Code Core handoff | Typed scoped result |
| `POST /api/v1/reviews/scan` | Basic static pattern analysis | Not full SAST |
| `POST /api/v1/reviews/council` | Selective multi-agent review | External models opt-in and synthetic-only |
| `POST /api/v1/assistant/ask` | Backwards-compatible assistant | Routed to Learning Core |

`X-Nodica-Demo-Token` is **not enterprise identity**. Tenant isolation, RBAC/ABAC, document ACLs and secure identity remain work in progress. Do not submit authentic enterprise information.

## 4. Provider routing, limits and fallback

Approved DeepSeek/Qwen-compatible provider adapters are server-configured. The browser cannot override model identities, system prompts, endpoint URLs or tools. Each role (`training`, `primary`, `security`, `quality`) has separate configuration. This demo caps output to 2,000 tokens for `training`, 1,000 for `primary` and 500 for each reviewer; these are **not** context-window sizes or guaranteed provider quotas. Without credentials/approval, use local lexical/static results with explicit status; never present simulated analysis as a completed audit. Enterprise quotas, circuit breakers, data-egress policy and pricing checks remain pending.

## 5. Service boundaries and security

The MVP uses a **modular FastAPI monolith**. Learning↔Code communication and auditor invocation are internal and typed. A TLS/OIDC/rate-limit gateway and isolated workers are future extractions. RabbitMQ is reserved for long-running jobs (document indexing, repository analysis), not individual chat turns. Phase 04 includes a development Compose file, contracts and optional publisher; **no running production consumer, DLQ or end-to-end async job pipeline** is implemented.

Trust boundary: server-owned prompts and policies; user input, retrieved documents, source code and LLM outputs are untrusted. Validate with Pydantic, bounded citations and static evidence; no executable tool privileges, automatic code changes or permission writes. A demo access token and heuristic secret screening do not provide enterprise security. Prompt injection has no single guaranteed mitigation: use threat modeling, adversarial testing, least privilege, ACLs and human decisions.

## 6. Clear team ownership and next steps

**Engine/product:** learning workflow, curriculum, code review orchestration, typed delegation, user feedback and frontend contracts.

**Security/integration:** enterprise OIDC and per-tenant ACL, controlled provider egress/fallback and budgets, permission-filtered RAG, trusted SAST, gateway, RabbitMQ consumer + idempotency/DLQ, telemetry without secrets, cross-tenant and prompt injection testing.

## 7. Integration boundary

The advanced UI lives on `feature/frontend`; phase 04 backend must be committed separately on `feature/backend`. The delivered frontend has no HTTP fetch calls and therefore does not yet integrate with FastAPI. Add typed API services and authenticated user journeys in an integration PR; don't manually mix branch contents.

**Internal references:** `docs/en/PHASE_04_TRAINING_CORE_AND_SERVICE_BOUNDARIES.md`, `docs/en/AGENT_CONTEXT_DELEGATION_CONTRACT.md`, `services/api/README.md`, `apps/web/README.md`, `packages/contracts/`.
