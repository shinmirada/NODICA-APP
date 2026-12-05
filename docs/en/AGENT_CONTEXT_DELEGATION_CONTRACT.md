> **Scope note (December 2026):** architectural contract for agent context boundaries. Read alongside the [current MVP status](CURRENT_MVP_STATUS.md); do not interpret it as a formal security audit or production guarantee.

> **Historical phase 03 record.** Current architecture: `README_FASE04.md` and `docs/en/PHASE_04_TRAINING_CORE_AND_SERVICE_BOUNDARIES.md`. The mentor is now an independent Learning Core.

# NÓDICA — Agent delegation and context isolation contract

**Version:** p3.2 · **Scope:** synthetic-data-only demo backend.

## Architectural decision

Only NÓDICA Core may delegate a task to a specialist. An auditor never inherits Core's full conversation, another auditor's history or previous request messages. Each invocation allocates a fresh role-specific system prompt, the server-approved demo rules, a fixed task objective and bounded line-numbered evidence.

| Validated focus | Security auditor | Quality auditor | Core |
| --- | --- | --- | --- |
| `security` | Invoked | Skipped | Human-review summary |
| `quality` | Skipped | Invoked | Human-review summary |
| `full` | Invoked | Invoked | Compares reports with static evidence |

The client may not send arbitrary system prompts, agent/model IDs, tools, URLs, tenant policies or histories. The demo is intentionally **stateless** across requests. `context_id` is unique per model invocation, not a durable chat-session identifier or access credential.

## Data boundaries

1. Client → Core: validated synthetic source snippets and an enumerated `focus`. Outbound model use additionally requires server enablement and per-request opt-in.
2. Core → specialist: only delegated, bounded, numbered source lines. The specialist adds its **own** trusted role instructions and server-owned safety rules.
3. Specialist → Core: strict JSON findings, screened against the **actually delegated** lines and original source. A string match is traceable evidence, not proof of a vulnerability.
4. Core → user: a bounded synthesis, status for all roles, and a mandatory `human_review_required` decision.

Core keeps its own model input/output budget; auditors have separate capped responses. Missing auditors are marked skipped/error rather than simulated. There is no tool execution, source modification or autonomous deployment.

## Important limitations and next work

The local suspicious-secret check is heuristic, not enterprise DLP. It does not authorize sending genuine employee or organization data. Providers have not been tested with real credentials in this version. The demo token is not real multi-tenant authentication, and no persistent sessions or cross-user memory exist yet.

Future sessions must be authorized and isolated by `(tenant, user, conversation, agent)` and must never allow client-provided role/system policies. The security/integrations engineer owns real authentication, tenant ACLs, provider privacy assessments, quotas, observability redaction and adversarial prompt-injection tests before real corporate use. The Python Core engineer owns typed delegation, response validation and coordinator regression tests.
