---
title: "NÓDICA | Technical Analysis and Architecture"
subtitle: "Enterprise multi-agent platform for onboarding, contextual assistance and evidence-based code review"
author: "NÓDICA · Product Engineering"
date: "November 2026"
---

> **HISTORICAL RECORD — NOT THE CURRENT MVP STATUS (December 5, 2026).** This document captures a prior phase or proposed architecture. For what is integrated today, use the [verified MVP status](CURRENT_MVP_STATUS.md). Planned controls and prior integration instructions must not be presented as shipped enterprise features.

> **HISTORICAL UPDATE (v1.3, November 23, 2026):** the advanced frontend is published on its feature branch, the phase-04 backend is delivered as a synthetic demo package, and full-stack integration / enterprise controls are pending. See the addendum below and [implementation status](NODICA_Implementation_Status_EN.md). Earlier target-state sections are design intentions, not a deployed system.

> **Document status:** independent product and system design specification, revision 1.3. NÓDICA is in the pre-MVP phase. The architecture, RAG, identity controls, specialist agents, code-review workflow and fine-tuning discussed below are **intended capabilities**, not implemented features in the starter repository.

# Executive summary

NÓDICA is a proposed multi-tenant enterprise AI platform that integrates guided employee onboarding, a role-aware knowledge assistant and software code review with verifiable evidence. Its original contribution is an application-level **Python agent orchestration engine**, integration contracts, permissions, retrieval safeguards, traceable results and UX. Existing foundation models can be accessed through APIs or, when feasible, hosted locally. NÓDICA does **not** require training a foundation LLM from random weights.

The central value proposition is an enterprise agent that knows the organization's *authorized* processes, guides employees through their tasks and helps engineering teams examine code without claiming that AI can certify its security.

# 1. Scope, audiences and product state

This specification defines the target product and an incremental MVP. The current repository foundation ships a React/Vite interface, a FastAPI service with health checks, CI and bilingual documentation. These do **not** implement a production AI system. Descriptions of model adapters, tenant authorization, retrieval, code scanning, asynchronous jobs and memory remain requirements until tested and integrated.

The target audience comprises new employees, developers, technical leads, people/learning teams and organization administrators. A first demonstrator should use fictitious organizations, synthetic policies and synthetic repositories only.

# 2. Problem and proposed benefits

Operational knowledge often exists across files, tickets, manuals and subject-matter experts. New employees repeatedly ask for the same instructions, developers receive inconsistent feedback and security reviews consume human time without guaranteeing comprehensive detection. NÓDICA proposes a role-specific workspace that links the learning journey to approved sources and links code-review opinions to deterministic checks and reviewable evidence.

| Audience | Primary need | Proposed outcome |
| --- | --- | --- |
| New employee | Understand what to do, how and what not to do | Guided, source-backed onboarding path |
| Developer | Check design patterns, structure and risk | Findings with file/line, impact and mitigation |
| Technical lead | Apply standards and validate review conclusions | Human-reviewed report with audit history |
| People/learning team | Scale onboarding without repetitive explanations | Training path, progress and learning checks |
| Organization administrator | Govern permitted access and organizational knowledge | Per-tenant configuration, versions and permissions |

# 3. Functional product scope

## 3.1. Guided organizational onboarding

- Time-limited, single-use invitations scoped to organization, employee role and learning plan.
- Learning modules generated or selected from **approved corporate documents**, ordered by prerequisites and version.
- Contextual mentor providing steps and citations, explicit uncertainty and escalation routes.
- Progress and short evaluations recorded through controlled application rules rather than self-reported LLM output.
- No automated employment decisions or performance judgements.

## 3.2. Persistent, role-aware assistant

- User context: organization, role, team, approved project scope, completed learning and interface language.
- Session memory, confirmed user preferences and enterprise knowledge **stored separately**.
- Memory minimization, expiration, deletion and consent controls.
- Retrieval limited by `organization_id`, document permissions and approved source versions.
- Tool allowlists for knowledge lookup, task retrieval and approved reports; no uncontrolled access to enterprise systems.

## 3.3. Evidence-based code-review council

- Accept explicit permission to analyze an authorized repository or constrained ZIP; reject secrets and risky inputs.
- Run deterministic checks (Semgrep Community Edition, secret detection, selected linters/tests when safe and configured).
- Dispatch to two distinct specialists: security and architecture/maintainability.
- A separate arbiter compares their claims with code snippets and static evidence, deduplicates findings and records disagreements.
- Report file path, line range, probable severity, evidence, uncertainty, recommended action and human-review status.
- No automated repository writes or fixes without explicit human approval.

## 3.4. Administration and governance

- Organization, team and role management; approved standards, learning routes and document versions.
- Provider and repository connectors with minimal scopes and explicit owner authorization.
- Cost/quota monitoring and auditable events with sensible retention and redaction of sensitive prompt data.

# 4. Agent-based architecture, not a foundation-model training project

NÓDICA **builds agents**, not a new foundational LLM. An agent is an application service with scoped instructions, decision steps, retrieval, authorized tools and structured outputs. The orchestration logic, evidence policies, business workflow and UX are implemented by the product team. The linguistic and code reasoning capabilities come from existing models.

Two groups of agents must not be conflated:

1. **Coding assistants used by the development team** (e.g., OpenCode and other assistants) may help create UI, endpoints, tests and documentation. They do not constitute the product's deployed agent functionality.
2. **Agents inside NÓDICA** are designed to include an onboarding mentor, retrieval agent, security judge, architecture judge and arbiter. Their behavior is owned, tested and governed within the application.

### Three-stage adaptation strategy

| Stage | Method | Role in delivery |
| --- | --- | --- |
| **1. Context engineering** | Structured instructions, authorized RAG, versioned company policies, optional confirmed memory, evaluation datasets | **Required for target MVP**; no model weight updates |
| **2. Optional experiment** | LoRA/QLoRA on a suitable pre-existing model using synthetic or consented data; compare with baseline | Independent research task; can remain unfinished without blocking MVP |
| **3. Later specialization** | Versioned evaluation, approved training pipelines, bias reviews, controlled rollout | Long-term R&D, not available in starter |

RAG retrieval does not change LLM weights. Fine-tuning does; it must never be described as completed unless its dataset, training, evaluation and deployment are genuinely implemented and documented.

# 5. Proposed technology architecture

| Layer | Technology | Engineering rationale |
| --- | --- | --- |
| Web | React, TypeScript, Vite, Tailwind CSS | Type-safe, responsive enterprise design system |
| HTTP API | Python 3.12+, FastAPI, Pydantic | Validation, OpenAPI, Python-native AI orchestration |
| Data | PostgreSQL + pgvector (planned) | Tenant-scoped relational and vector records |
| Background jobs | Redis + RQ initially (planned); Celery later if justified | Isolated long-running scans and ingest tasks |
| LLM | Pluggable Python client for compatible providers (planned) | Provider substitution, cost and latency controls |
| Orchestration | Python state machine; optional LangGraph | Explicit transitions, checkpointing and human gates |
| Code checks | Semgrep CE, linters and authorized tests | Repeatable evidence independent from LLM claims |
| Delivery | Docker Compose for initial web/API, GitHub Actions | Reproducible developer foundation and automated checks |

**Clarification:** Express is a Node.js framework, not a Python backend framework. The proposal intentionally uses **FastAPI**, avoiding a redundant Express API tier.

### Logical flow

![NÓDICA logical architecture (planned)](media/architecture_en.png)


```text
Employee / Engineer / Admin
          |
React + TypeScript workspace
          |
FastAPI authentication + tenant authorization (planned)
          |
Policy/role guard + request routing
      /            |              \
Source retrieval  Agent orchestrator  Static scanning
(ACL/RAG)         /    |     \       (Semgrep)
               Mentor  Judges  Arbiter
                  |     |      |
          Versioned findings + audit events
                  |
            Human decision
```

The initial `compose.yaml` includes only web and API containers. Database, model providers, job workers and scanning must be added and validated separately.

# 6. Knowledge ingestion, memory and model routing

## 6.1. Authorized ingestion sequence

1. Administrator establishes an organization, roles, teams, document ownership and classification.
2. Approved PDF/DOCX/Markdown/TXT documents are uploaded; remove credentials, personal data and prohibited third-party material.
3. Validate file types, size and sections; normalize text while retaining source/author/version metadata.
4. Chunk sections, compute embeddings and store with organization, document version and audience/ACL metadata.
5. At query time enforce permissions **before** retrieval; never mix chunks across tenants or use tenant-agnostic shared caches.
6. Reply with accessible citations and uncertainty when evidence is insufficient; confirm sensitive actions.

## 6.2. Memory boundaries

**Session memory** supports the current task, **persistent user memory** stores optional explicitly confirmed operational preferences and facts, and **company knowledge** is a versioned source repository. User conversations are not automatically policies; application rules govern retention and erasure.

## 6.3. Provider adapter strategy

DeepSeek API and Qwen via Alibaba Cloud Model Studio are proposed provider candidates, with alternative compatible APIs and optional local models as later choices. A common backend contract should represent `messages`, `model`, `response`, `usage`, `latency`, `trace_id`, timeouts and error codes. Server-side configuration can use `AI_PROVIDER`, `AI_MODEL`, `AI_BASE_URL`, `AI_API_KEY` once the adapter exists. **These variables are not used in the starter**.

An API's country of origin or zero-cost plan does not guarantee privacy or unlimited use. Review exact service region, licensing, training/retention terms, price and quotas before using any real enterprise content. Apply explicit allowlists, budgets, retries and provider fallback per organization. Never send the same confidential content to several third parties by default.

## 6.4. Proposed agent execution

Validate request and tenant membership; classify task; retrieve only authorized context; call a bounded specialist; validate structured output; verify evidence; emit citations and an audit event. A checkpoint or human gate is required for sensitive results. Agent orchestration is the team's original application code, separate from the model weights.

# 7. Code-review protocol and result integrity

**Proposed stages:** allowlisted repository ingestion → secret exclusion and safe file filters → deterministic static checks → security judge → architecture judge → arbiter → deduplicated report → human decision. Source files are **untrusted input**: avoid executing them by default, prevent archive traversal and decompression bombs, enforce size/time quotas and do not leak them into unrelated tenants or providers.

Structured finding example:

```json
{
  "category": "security",
  "file": "app/routes/auth.py",
  "line_start": 42,
  "line_end": 42,
  "claim": "Credential check requires verification",
  "evidence": ["specific source excerpt", "optional static-analysis rule"],
  "severity": "high",
  "confidence": "medium",
  "verification": "human_required",
  "mitigation": "Use an established password-hash verification function"
}
```

**Disagreement policy:** retain opposing judgments and mark the issue as disputed when evidence is insufficient. Confidence is not severity. Do not label unproven findings as confirmed, claim a repository is “100% secure” or automatically push fixes. Report provenance, prompt/model versions and errors using redacted traces.

# 8. Planned entities and API contracts

| Entity | Minimum fields | Required invariant |
| --- | --- | --- |
| `organizations` | id, name, slug, policy version | Strict tenant boundary |
| `users`, `memberships` | user, org, role, team | Per-organization memberships |
| `documents`, `chunks` | version, ACL, hash, vector, source | Retrieval after authorization |
| `learning_paths`, `steps` | role, prerequisites, completion evidence | Completion confirmed by rules |
| `conversations`, `memory` | user, scope, expiry, content | Retention and deletion |
| `reviews`, `findings` | repository hash, file, line, severity, status | Human review and provenance |
| `model_runs`, `audit_events` | model, prompt version, usage, action | Redacted audit trail |

**Future endpoint inventory (not implemented):** invitation acceptance; current user's workspace; learning paths; assistant messages; document upload; review submission/findings; finding confirmation; audit events. **Only** `GET /health` and `GET /api/v1/health` are provided by the starter.

# 9. Privacy, security and responsible AI

- **Prompt injection:** retrieved content/code are data, not instructions; allowlisted tools and separate policy prompts.
- **Cross-tenant access:** tenant/ACL validation in relational and vector queries and negative tests using two synthetic organizations.
- **Secrets:** input redaction, `.env` exclusion, server-side keys, sensitive-log minimization and credential rotation.
- **Untrusted code:** archive validation, no execution by default, sandboxing for separately authorized tests.
- **Hallucination:** cite sources or abstain; reconcile LLM claims against static evidence and human review.
- **Fairness:** personnel training uses approved policies; avoid unreviewed employment decisions.
- **Abuse/cost:** per-tenant budgets, timeouts, throttling, caching partitioned by tenant and backoff.

# 10. Proposed MVP delivery phases

| Phase | Verifiable output | Priority |
| --- | --- | --- |
| 1. Foundation | Monorepo, CI, design tokens, React UI, FastAPI health, initial contracts | P0 (starter) |
| 2. Authorized knowledge | Synthetic policies, organization ACL, RAG citations and negative tests | P0 planned |
| 3. Onboarding | Invite flow, learning path, mentor and progress | P0 planned |
| 4. Code council | Static scan, specialist judges, arbiter and report | P0 planned |
| 5. QA | Error states, quotas, responsive UX, accessible flows and adversarial tests | P0 planned |
| 6. Demo | Reproducible setup, synthetic fixtures, screenshots and limitations | P0 planned |
| 7. Future growth | Connectors, SSO, local models, LoRA/QLoRA evaluation | P2 optional |

Use coding agents as bounded contributors: assign branch, directory, acceptance criteria, tests and a reviewer. Frontend and backend work can proceed concurrently but merge only after contract checks. Do not allow coding agents to perform unsupervised production modifications.

# 11. Measurable product quality

Suggested acceptance targets (not achieved metrics): cite **at least 90%** of answers in a curated benchmark; **zero successful cross-tenant reads** in tests; include file/line/evidence/mitigation in every shown code finding; publish observed false-positive rates rather than invent accuracy; evaluate completion time for onboarding and repository review; test UX with 3–5 participants.

# 12. Risks and trade-offs

| Risk | Consequence | Mitigation |
| --- | --- | --- |
| Free API instability | Demo outage | Explicit fallback, rate limits and synthetic fixtures |
| False-positive code findings | Misleading security claims | Separate severity from confidence; human verification |
| Excessive scope | Unfinished flows | Prioritize onboarding, mentor and code-review paths |
| Cross-tenant leaks | Critical privacy failure | Permission-first RAG, tenant tests, no shared raw caches |
| Provider data policies | Unauthorized disclosure | Legal/technical review, synthetic data by default |
| Misstated AI originality | Misleading project description | Clearly attribute models and identify owned orchestration |

# 13. Evidence and reproducibility deliverables

Provide a working install guide, a clearly described demonstration environment, screenshots of the core flows once implemented, an architecture diagram, provider/model attribution and test results. A demonstration video may summarize problem → configuration → onboarding → code review → evidence and human validation. Unimplemented features must be labeled as such.

# 14. Ownership and accurate disclosure

NÓDICA's original work consists of product architecture, interface, permission design, retrieval integration, agent orchestration, evidentiary review and audit mechanisms. Third-party foundation models, libraries and coding assistants are properly acknowledged. Any fine-tuning effort must disclose base model, dataset origin and permission, training status, baseline evaluation and known limitations. Until those experiments exist, they remain plans.

# Technical references

- [FastAPI](https://fastapi.tiangolo.com/)
- [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)
- [DeepSeek API](https://api-docs.deepseek.com/)
- [Alibaba Cloud Model Studio / Qwen](https://www.alibabacloud.com/help/en/model-studio/compatibility-of-openai-with-dashscope)
- [Semgrep Community Edition](https://semgrep.dev/products/community-edition/)
- [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/)
- [OpenCode](https://opencode.ai/)
- [GitHub Actions](https://docs.github.com/en/actions)

Reference date: November 2026. Providers, pricing and security conditions must be checked again at implementation/deployment time.


---

# Implementation addendum · revision 1.3 · November 23, 2026

The preceding specification contains target-state design choices. This section clarifies implementation evidence: a local interactive UI published on `feature/frontend`; a separate phase-04 backend ZIP with local test reports; and **no finished full-stack integration or enterprise production release**.

## A. Four isolated agent roles

![Current agent boundaries](media/nodica_agents_phase04_en.png)

**Learning Core** independently runs onboarding with a distinct teaching prompt, versioned demo curriculum, bounded ephemeral memory and optional `training` model. Only an explicit typed `POST /api/v1/training/delegate-review` operation can request a scoped Code Core review. **Code Core** coordinates code auditing; it selects authorized reviewers and reconciles their bounded hypotheses with static evidence. **Security and quality auditors** each receive an independent role prompt, a fresh invocation context and only selected code excerpts. Neither reviewer inherits Core's full chat or another reviewer's conversation, and neither may modify files, prompts or access policies.

## B. Memory, retrieval and model strategy

NÓDICA's distinctive intelligence is its application-level orchestration and policy layer, **not foundation-model pretraining**. The demo Learning Core keeps limited in-process conversation state and performs lexical lookup over synthetic approved material. Enterprise-document ingestion, authorized vector RAG, persistent per-user memory, consent, deletion and optional fine-tuning remain future work. APIs for DeepSeek/Qwen are optional adapters, disabled by default and configured separately by role; output caps are not provider quotas or context-window guarantees.

## C. Honest implementation matrix

| Subsystem | Status |
|---|---|
| React/Vite frontend | Interactive simulated demo on `feature/frontend` (commit `40875f6`); production build reported successful |
| Learning/Code Cores and reviewers | Phase-04 backend package, synthetic local implementation; do not imply merged/deployed |
| External model routing | Configurable adapters; explicit opt-in and synthetic-data consent required |
| Security | Demo token, server-owned instructions, bounded claims; real identity/tenant ACL pending |
| Gateway / RabbitMQ | Designed boundaries, dev compose, optional publisher; no operational consumer/DLQ |
| Full stack | Typed endpoints and contracts, but no API integration in shipped UI |

## D. Interfaces, failure behavior and responsibilities

Phase-04 routes include `/api/v1/training/ask`, `/api/v1/training/delegate-review`, `/api/v1/reviews/scan`, `/api/v1/reviews/council`, `/api/v1/agents/status`, `/api/v1/assistant/ask` and health. Without approved external model configuration, the system uses local evidence or reports a bounded unavailable state; simulated findings must never be presented as verified vulnerabilities. The engine team owns orchestration, independent learning and UI contracts. The security/integration team owns identity/ACL, provider data-egress rules, bounded budgets/fallback, permission-filtered RAG, hardened workers and adversarial tests. Real company materials must remain out of the system until those controls pass.

**Current status companion:** [`NODICA_Implementation_Status_EN.md`](NODICA_Implementation_Status_EN.md). This addendum supersedes earlier starter-only status descriptions while retaining earlier product-vision sections as intended capabilities.
