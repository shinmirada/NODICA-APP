# NÓDICA — Judge demonstration and testing guide

> **System capabilities and limitations:** [current verified MVP status](CURRENT_MVP_STATUS.md). This demo requires a configured local FastAPI; the public GitHub repo is source code, not a hosted web application.


**For:** SLAY HACKS 2026 reviewers and team members
**Language:** English by default; Spanish also available
**Status:** Local hackathon MVP with **fictional reference data**, not a production deployment.

## What this demonstration shows

NÓDICA combines (1) guided employee learning based on controlled organizational sources and (2) collaborative code review using a static scanner and a role-separated AI agent council. Human review remains mandatory.

## How to start the demo

Use the [root README](../../README.md) for Windows commands. Start **both FastAPI (`127.0.0.1:8000`) and Vite (`127.0.0.1:5173`)**. Their local `NODICA_DEMO_TOKEN` values must match. Tests and static-only review do not require external API credentials.

For **live external AI**, the backend must have an enabled, configured provider for each required role, and the UI needs explicit authorization for synthetic content. No credentials belong in the browser or public screenshots. If a hosted demo is supplied, follow the deployment's own instructions rather than assuming local Vite proxy behavior will work on the internet.

## Suggested three-minute walkthrough

1. **Home (0:00–0:20):** identify NÓDICA and the onboarding/assistant entry points.
2. **My learning (0:20–0:40):** show one module, the five-step path and browser-local progress.
3. **AI assistant (0:40–1:25):** select English, create a new conversation, use the safe prompt below, enable external AI only if the backend is configured and the inputs are fully synthetic. Show citations and the response label.
4. **Code review (1:25–2:10):** use the bundled synthetic `metrics` project, consent to external auditors if available, and run **New review**. Show the line evidence, static finding and Security/Quality/Primary reports.
5. **Technical report (2:10–2:40):** view finding details, human-review decision panel and optional JSON export/PDF printing.
6. **Administration → AI services (2:40–3:00):** show configured role statuses. Status indicates configuration, not guaranteed live provider availability.

## Questions that match the approved source corpus

**English — verified demonstration candidate:**

> How should a new Horizon Labs employee request minimum access permissions?

**Spanish — verified demonstration candidate (switch the UI to ES first):**

> ¿Cómo solicito permisos para un nuevo empleado?

**Alternative topics for exploration, not guaranteed fixed output:** onboarding guidance; why least-privilege access matters; why reviewed code needs supporting evidence and human approval; how credentials should be handled. The reference corpus contains only a few short, **Spanish-language synthetic documents**: a welcome guide, a development-security policy and a data-privacy policy. Source IDs include `demo-onboarding-1`, `demo-security-1` and `demo-privacy-1`.

The assistant is **not** a general-purpose unrestricted chatbot in this workflow. A request may be declined if approved sources do not cover it. English questions are supported by bilingual retrieval and response-language guidance in the integrated local code; citations may display original Spanish source titles. Answers may vary across model runs. This is expected and should not be hidden.

## Code Core example

The bundled synthetic file `src/utils/metrics.ts` contains:

```typescript
export function average(values: number[]): number {
  const total = values.reduce((a, b) => a + b, 0)
  return total / values.length
}
```

The static scanner may identify a possible division-by-zero or invalid average for an empty array. With external consent and successful role configuration, Security, Quality and Primary agents can add scoped observations. An agent report is **not** proof that the bug is exploitable. The app never runs uploaded source code or applies automatic fixes. A reviewer can record a local confirmation or dismissal and justification.

## Expected results and troubleshooting

| Observation | Meaning / action |
| --- | --- |
| Assistant returns a cited answer | Matching synthetic sources were retrieved; external model use, if any, is shown by the response mode/label |
| Assistant declines due to insufficient sources | Expected safe behavior for unsupported queries; try one of the documented topics |
| Assistant gives a source-based reply instead of a model reply | External model may be disabled, unconfigured, rate-limited or unavailable; verify backend status and logs |
| Code review shows only a static finding | No consent, configuration or provider availability for council; deterministic checks can still run |
| Admin says provider is configured | Configuration detected; this does **not** guarantee reachability or quota |
| HTTP 500 / no connection | Ensure FastAPI is running and the development proxy/demo token match |

## What is local vs API-backed?

| API-backed | Browser-local prototype data |
| --- | --- |
| Training answers and sources; code scan/agent council; agent configuration status | Onboarding progress; editable document library; organization/person administration UI; review decision history; some settings |

Publishing a document in the local Documents screen **does not add it to Learning Core's server-side corpus**. Do not claim full organizational document synchronization, semantic RAG, production identity, durable audits, or privacy guarantees for real data.

## Suggested voiceover / submission note

Describe NÓDICA as a **working synthetic-data MVP**. Emphasize independent Learning and Code Cores, explicit external-AI consent, audit-style evidence, and the human decision point. Do not claim that all user-facing pages are backed by persistent enterprise services.
