# NÓDICA — Enterprise AI Agent Platform

**Hackathon MVP · SLAY HACKS 2026**

**Status:** Integrated React + FastAPI prototype; tested locally with synthetic data. **Not production-ready.**

**Working branch:** [`integration/nodica-v1.5`](https://github.com/shinmirada/NODICA-APP/tree/integration/nodica-v1.5)

[Español](README.es.md) · [Judge demo guide (English)](docs/en/JUDGE_DEMO_GUIDE.md) · [Guía de evaluación (español)](docs/es/GUIA_DEMOSTRACION_JUECES.md)

[Current verified MVP status](docs/en/CURRENT_MVP_STATUS.md) · [Documentation index](docs/en/README.md) · [Spanish status](docs/es/ESTADO_ACTUAL_MVP.md)

**Publication provenance:** this MVP was developed on `integration/nodica-v1.5`. Its publication on `main` is managed through a reviewed pull request; consult the commit history to identify the current default-branch version. Historical phase documents remain in `docs/` and do not supersede the verified MVP status.

## What is NÓDICA?

NÓDICA explores how coordinated AI agents can support two different workplace tasks in one interface:

- **Learning Core:** an independent assistant for employee onboarding and company policies. It retrieves approved synthetic reference excerpts and may use a configured LLM to explain them with citations. It can decline to provide unsupported details. Spanish and English are supported.
- **Code Core:** a read-only source review workflow combining deterministic static patterns with optional reviews from independent **Security** and **Quality** auditors. A **Primary** agent synthesizes their reports. The UI shows supporting evidence, model status and warnings; **humans record the final decision**.

The frontend is built with **React, TypeScript, Vite and Monaco**; the API uses **Python, FastAPI and Pydantic**. Approved external providers can be configured on the backend, including Groq. Separate API keys per role do **not** create additional free quota for a shared provider organization.

## Working features and boundaries

| Feature | MVP behavior | Important boundary |
| --- | --- | --- |
| Home / onboarding | Five-module guided learning path; browser-local progress | No server-side learner account sync |
| AI assistant | FastAPI `/api/v1/training/ask`, citations, session continuity, guarded external LLM | Only approved reference sources; may abstain; no semantic RAG |
| Code review | FastAPI `/api/v1/reviews/council`, static findings, optional agent council, technical report | Does not execute or patch uploaded code; AI observations require verification |
| Human decision | Confirm/dismiss with a recorded reason and visible history | Demo decisions are stored in browser-local state, not a formal audit ledger |
| Documents / administration | Interactive local library, policy and organization screens; live agent status | Many administrative edits remain local-only, without enterprise server sync |
| Language | English-first interface and Spanish selector; language-aware API requests | Existing historical sessions and static source titles can retain original language |

The `GET /api/v1/agents/status` endpoint reports configuration; **configured does not guarantee the provider is reachable or has available quota**. No OIDC/SSO, production tenant isolation, durable messaging, authenticated enterprise document ingestion, semantic vector search, or comprehensive DLP is claimed.

## Run locally (Windows)

Requirements: Python 3.12+, a current supported Node.js/npm version (Node 22 recommended for this project), and Git. You do **not** need a paid API key to run automated tests or static-only review.

**1. FastAPI** — from a Windows CMD terminal in the repository root:

```cmd
cd services\api
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -e ".[dev]"
set "NODICA_ALLOW_EXTERNAL_LLM=false"
set "NODICA_DEMO_TOKEN=YOUR_OWN_RANDOM_PRIVATE_TOKEN"
.venv\Scripts\python.exe -m pytest -q
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Create a private random token locally, for example with `.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(32))"`, and use it only in your local configuration. Never copy a real token or API key into the repository.

**2. Frontend** — open a **second** CMD terminal from the repository root:

```cmd
cd apps\web
set "NODICA_DEMO_TOKEN=THE_SAME_PRIVATE_TOKEN_AS_FASTAPI"
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Vite forwards `/api` requests to `http://127.0.0.1:8000` and attaches the local demo token **server-side**. The backend **must be running** for the assistant, code review and service status endpoints. Starting only Vite shows the UI but not a functioning API.

**Optional live AI:** for approved, entirely fictional input, configure the Learning, Primary, Security and Quality role providers **only in the backend environment**, enable `NODICA_ALLOW_EXTERNAL_LLM=true` for that backend process, and tick the relevant consent boxes before sending a request. The repository's `services/api/scripts/Configurar_Consejo_Groq.ps1` securely prompts for the three Code Core role keys on PowerShell; it does **not** set the separate Training key. Follow [the judge guide](docs/en/JUDGE_DEMO_GUIDE.md) for demo steps. Do not publish secrets or send sensitive company code.

## Reproducible demonstration

Recommended English Learning Core prompt (synthetic company only):

> How should a new Horizon Labs employee request minimum access permissions?

Recommended Spanish prompt:

> ¿Cómo solicito permisos para un nuevo empleado?

Prompts are **examples, not hardcoded commands**. More general questions can legitimately produce an insufficient-sources response. The source corpus currently covers onboarding, least privilege, safe engineering and code review expectations; the local Documents UI does not automatically add sources to Learning Core.

To demonstrate Code Core, open the bundled `metrics` sample and review the `average` function in `src/utils/metrics.ts`, whose `return total / values.length` expression may need an empty-array guard. Run static analysis or, with explicit consent and configured keys, the three-agent council; inspect the source line, advisory finding and human review workflow.

**Validation observed in the local integration:** 125 Python tests passed (one deprecation warning reported); Vite/TypeScript production build succeeded. These results are local checkpoints, not a production compliance certification.

## Source layout and historical documentation

- `apps/web/` — React UI, Monaco, local mock data and FastAPI client; [frontend details](apps/web/README.md).
- `services/api/` — FastAPI, independent agent contexts, synthetic sources, static scanner and test suite; [API details](services/api/README.md).
- `docs/en/` and `docs/es/` — architecture, technical decisions and earlier phase documentation. Some **historical Phase 05 documents describe an earlier, disconnected frontend** and should not be used as the current MVP status.
- `services/api/app/company_context/demo.json` — versioned, fictional source materials. Do not confuse these with editable browser-local documents.

This is a development/hackathon prototype. Human review is required; static pattern matches and model output are not confirmed vulnerabilities. Use synthetic, authorized information only.
