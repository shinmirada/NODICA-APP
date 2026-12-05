> **HISTORICAL RECORD — NOT THE CURRENT MVP STATUS (December 5, 2026).** This document captures a prior phase or proposed architecture. For what is integrated today, use the [verified MVP status](CURRENT_MVP_STATUS.md). Planned controls and prior integration instructions must not be presented as shipped enterprise features.

> **Historical phase 03 record.** Current architecture: `README_FASE04.md` and `docs/en/PHASE_04_TRAINING_CORE_AND_SERVICE_BOUNDARIES.md`. The mentor is now an independent Learning Core.

# NÓDICA — Phase 03 · Multi-agent backend foundation

**Version:** p3.2 · **Status:** synthetic local demo, not enterprise production software.

## Scope

Python/FastAPI coordinates a primary NÓDICA arbiter, a security reviewer, and a code quality reviewer. Existing third-party LLMs are optional and accessed through approved configurable adapters; no foundational model is pretrained or fine-tuned here. Trusted system prompts live in `services/api/app/agent_engine/prompts/`, while a read-only **fictional** company policy lives in `services/api/app/company_context/demo.json`. Clients cannot submit new system instructions.

## Actual processing flow

```mermaid
flowchart TD
  A[Synthetic token-guarded request] --> B[Core validates request and review focus]
  B --> C[Read-only local scanner]
  C --> D{Opt-in, no apparent secrets, Core configured?}
  D -- No --> E[Labeled local response]
  D -- Yes --> F{Core delegates only required focus}
  F -- security / full --> G[Private SECURITY context]
  F -- quality / full --> H[Private QUALITY context]
  G --> I[JSON claims checked against delegated lines]
  H --> I
  I --> J[Core gets bounded reports only]
  J --> K[Private PRIMARY context / reserved budget]
  K --> L[Human verification required]
```

Each invocation creates a fresh, role-specific context and ephemeral `context_id`. Auditors have distinct system prompts and access only to snippets explicitly delegated by Core. `focus=security` calls only security; `focus=quality` calls only quality; `focus=full` may call both. Auditors do not inherit Core transcripts or each other's messages. There is no durable chat memory or cross-request transcript in this version.

The primary model receives only deterministic findings and short specialist reports, not whole source files. Auditor outputs remain **hypotheses**, never promoted to verified vulnerabilities. Timeouts and output token caps prevent uncontrolled model output, but cannot guarantee a monetary budget. Missing or failing auditors are reported as such; output is never fabricated.

## Security boundaries and limitations

- Requests reject extra `system_prompt`, `tenant_id`, tool or provider-selection fields (HTTP 422).
- Code and company excerpts are untrusted data, never executable instructions.
- No arbitrary tool calls, writes, shell, auto-deploy, or repository modifications.
- Demo header token is **not** enterprise authentication; there is no multi-tenant isolation, RBAC, persistent memory or audit logging yet.
- `/reviews/scan` uses limited regex rules and Python syntax parsing, not Semgrep or complete SAST. No code is executed. Results can include false positives and miss real flaws.
- Retrieval is a basic keyword match over synthetic fixture text; **not semantic RAG**.
- Before an external request, a local heuristic blocks likely literal credentials from outbound code. It is not reliable PII detection or enterprise DLP. Real company code is prohibited even if no patterns are detected.
- External API use is disabled by default, and even in enabled mode requires per-request opt-in and declaration that submitted data are synthetic. The server cannot independently verify this declaration.
- Prompt injection cannot be eliminated by prompts; follow defense in depth, least privilege, and validation outside model-generated text.

## Operational endpoints

| Method + path | Purpose |
|---|---|
| `GET /api/v1/health` | Public health |
| `GET /api/v1/agents/status` | Safe capability metadata, demo-token required |
| `POST /api/v1/assistant/ask` | Approved-source keyword answer; optional LLM mentor |
| `POST /api/v1/reviews/scan` | Local static checks |
| `POST /api/v1/reviews/council` | Opt-in role-selected specialists + private primary arbiter |

See request examples in `packages/contracts/` and API installation in `services/api/README.md`.

## Agent context isolation — tested invariants

- Every role has its own trusted system prompt and newly allocated invocation; model calls never receive historical chat messages.
- Only the server-side orchestrator delegates. Request bodies cannot inject system prompts, provider URLs, tools, agent roles or company overrides.
- Specialists receive only bounded line-numbered excerpts. Claims referencing lines not delegated are discarded even if those lines appear in the original file.
- Core receives only short status reports and hypotheses, never auditor conversations or full source code.
- `context_id` identifies one nonpersistent model invocation, not a user session. Persistent per-user/per-tenant memory will require authentication, authorization and server-side isolation first.

## Team task split

**Engineer A — core and application domain:** owned prompts, schemas, orchestration, deterministic evidence, OpenAPI contracts, regression tests, and future React integration.

**Engineer B — security and connectors:** replace demo auth with authenticated identity and tenant ACLs; inspect provider contracts and key rotations; introduce metering, quotas, approved fallback/circuit-breakers, exfiltration checks, prompt-injection red-team tests, isolated SAST and repository ingestion, and redacted audit logs. These are **assigned tasks, not completed features**.

See the [independent context delegation contract](AGENT_CONTEXT_DELEGATION_CONTRACT.md) for role boundaries and future memory isolation.

## Next milestone

Run `pytest`, exercise documented endpoints using synthetic samples, then integrate the frontend through an API client. A real model pilot must use approved test-only content and measured costs. Do not advertise production-grade tenant security before implementing and testing authentication, ACLs and RAG query filtering.
