# NÓDICA — Verified MVP status (December 5, 2026)

**Purpose:** authoritative public-facing description of the SLAY HACKS 2026 prototype. This document describes the integrated code snapshot at commit [`f7aaf65`](https://github.com/shinmirada/NODICA-APP/commit/f7aaf65aeddcc0ecaa53f950ea06b29f8639a44a) on `integration/nodica-v1.5`, cross-checked against the project archive and the local validation results provided by the development team. **Not a production release or security certification.**

[Español](../es/ESTADO_ACTUAL_MVP.md) · [English README](../../README.md) · [Judge demo](JUDGE_DEMO_GUIDE.md)

## What is implemented

| Area | Integrated MVP behavior | Boundary that must be stated |
| --- | --- | --- |
| Web interface | React, TypeScript, Vite and Monaco; home, five-module onboarding path, learning assistant, code editor/review, report, documents and administration views | Onboarding progress, document library, visual roles/people and review decisions are primarily **browser-local**, not enterprise-backed records |
| Learning Core | Independent FastAPI `POST /api/v1/training/ask`, short-lived session history, grounded synthetic document citations, optional external LLM, response language ES/EN | Three small server-owned fictional reference documents; lexical bilingual matching is **not** vector/semantic RAG. No source match can yield a safe abstention **without invoking an LLM** |
| Code Core | FastAPI `POST /api/v1/reviews/council`, local static patterns, evidence with file/line, optional independent Security + Quality agents and a Primary synthesis | Never executes user code, deploys changes, or confirms a defect automatically. Model opinions and pattern findings require human assessment |
| Agent/service status | `GET /api/v1/agents/status` shows configured roles, external permission and backend capabilities | Configured does not mean provider reachable or quota available; do not expose API keys |
| Authentication and tenant boundaries | Demo token for local UI; development JWT and tenant-scope foundations in API | Not enterprise SSO/OIDC, production-grade tenant isolation, durable audit log or approved document ingestion |
| Infrastructure | Typed job/broker contracts and a local in-process worker proof of concept | No production RabbitMQ consumer, distributed exactly-once guarantee or durable queue processing |

The four LLM **roles** are Learning/Training, Primary, Security and Quality. Learning Core remains independent of Code Core conversations. Each external role must be configured on the **backend**; consent and synthetic-data confirmation are required for requests to external providers. Groq is an implemented optional provider, not an always-on cloud deployment. Each model may return different text on different calls.

## Reference corpus and supported questions

The server demo file [`demo.json`](../../services/api/app/company_context/demo.json) includes `demo-onboarding-1` (welcome/minimum permissions), `demo-security-1` (evidence for code reviews and human approval), and `demo-privacy-1` (personal data, confidential code and least privilege). The documents are synthetic and originally written in Spanish; bilingual lexical retrieval was added in the integrated version to find eligible sources in Spanish or English.

Suggested English question, with interface set to `EN`:

> How should a new Horizon Labs employee request minimum access permissions?

Suggested Spanish question, with interface set to `ES`:

> ¿Cómo solicito permisos para un nuevo empleado?

For the code review, use the synthetic `metrics` example shown by the web editor, particularly `src/utils/metrics.ts`: `return total / values.length` is a potential empty-array edge case. The analysis is advisory, and validation remains human.

These example questions are **not hardcoded passwords, a fixed answer list, or guaranteed outputs**. Novel policy questions outside the approved corpus can correctly return an insufficient-sources message. Uploading a file through the browser-local Documents view does **not** add it to Learning Core's backend corpus. Do not tell reviewers that it does.

## How to reproduce locally

From the repository root, use **Windows CMD**. In terminal A:

```cmd
cd services\api
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -e ".[dev]"
set "NODICA_ALLOW_EXTERNAL_LLM=false"
set "NODICA_DEMO_TOKEN=YOUR_PRIVATE_DEMO_TOKEN"
.venv\Scripts\python.exe -m pytest -q
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

In terminal B, starting again from the repository root:

```cmd
cd apps\web
set "NODICA_DEMO_TOKEN=THE_SAME_PRIVATE_DEMO_TOKEN"
npm ci
npm run build
npm run dev
```

Open <http://127.0.0.1:5173>. The Vite development proxy forwards `/api` requests and attaches the demo token from its **server-side process**. Never put a live token in Git history, UI source, a screenshot or a public archive. For live LLM calls, configure the relevant provider variables in the FastAPI process, restart it with `NODICA_ALLOW_EXTERNAL_LLM=true`, and provide the required UI consent only for approved synthetic material. The bundled Code Core Groq setup script configures **three** council roles, not the independent Training key.

**Local verification checkpoint:** the developer reported **125 passing backend tests**, a successful TypeScript/Vite build and live Spanish/English Learning Core responses on December 5, 2026. The CI workflow runs on pull requests to `main`; require green CI before merging. These are local/development checks, **not** an audit of production deployments or model accuracy.

## Publication and known limitations

- This MVP originated on `integration/nodica-v1.5`. Its synchronization to the default branch `main` should be verified in Git history and the pull request. Do not merge older `feature/frontend`, `feature/backend` or `feature/agents` branches directly afterward without comparing commits and trees.
- External inference requires a real valid provider setup, available quota and explicit consent. API errors must not be hidden with fictitious success data.
- No mature semantic RAG, persistent multi-tenant knowledge base, real enterprise document synchronization, OIDC/JWKS, comprehensive DLP, durable broker, real code execution, automated code changes, or certified vulnerability assessments.
- Only synthetic/authorized data belongs in this public demo. Locally generated archives may contain `.env.local`, `.venv`, `node_modules` and compiled output and **must not** be republished as-is.

## Document lineage

The November revision-1.3 Word/Markdown architecture and UI/UX documents, the Phase 03/04 guides and the December 2 Phase 05 integration notes remain **historical design and delivery records**. Their dates and planned features are not evidence of current implementation. See the [English documentation index](README.md) and [Spanish index](../es/README.md). This current-status page and the root README take precedence when there is a conflict.
