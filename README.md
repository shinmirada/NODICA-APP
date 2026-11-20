# NÓDICA · Enterprise Agent Platform

**Status:** technical starter / pre-MVP. The repository contains a runnable web foundation and API health endpoint. The enterprise agents, authentication, tenant isolation, RAG, onboarding workflows and security reviews are **planned**, not implemented yet.

> **Idioma:** [Español](README.es.md) · **Language:** English (this document)

NÓDICA proposes an enterprise AI agent platform to guide employee onboarding, answer questions using **authorized company knowledge**, and support developer code reviews with traceable evidence. Its differentiator is a Python-based **agent orchestration layer** built around existing foundation models; it is **not** a new LLM trained from scratch.

## Architecture

| Layer | Location | Stack | Starter status |
| --- | --- | --- | --- |
| Web UI | `apps/web/` | React, TypeScript, Vite, Tailwind CSS | Branded dashboard + live API status |
| API | `services/api/` | Python 3.12+, FastAPI | `/health` and `/api/v1/health` |
| Agent engine | `services/api/app/agent_engine/` | Python, future LangGraph adapter | Design scaffold only |
| Model providers | `services/api/app/providers/` | Future DeepSeek/Qwen adapters | Design scaffold only; no API calls |
| Knowledge/RAG | `services/api/app/retrieval/` | Future PostgreSQL + pgvector | Design scaffold only |
| Async jobs | `services/worker/` | Future Redis + RQ | Design scaffold only |
| Contracts | `packages/contracts/` | API schemas and shared contracts | Initial JSON health example |
| Infrastructure | `infra/`, `compose.yaml` | Docker Compose | Web + API development containers |

**Scope distinction:** this repository is an initial foundation; architecture and UI concepts in `docs/` describe the intended system, not delivered capabilities. No enterprise documents, credentials or repositories are bundled.

## Quick start (Windows PowerShell)

Prerequisites: **Node.js 22.12+**, npm, **Python 3.12+**, Git. Development installs use package managers and require Internet access.

**Terminal 1 — API**

```powershell
cd services/api
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

If `py -3.12` is unavailable but you have Python 3.12 or newer, use `python -m venv .venv` instead.

**Terminal 2 — web**

```powershell
cd apps/web
npm install
npm run dev
```

Open <http://localhost:5173>. Health check: <http://localhost:8000/api/v1/health>. API documentation: <http://localhost:8000/docs>. In development Vite proxies `/api` to FastAPI.

**Alternative — Docker Compose**

```bash
docker compose up --build
```

Open <http://localhost:5173>. Stop with `docker compose down`. Docker runs only the frontend and API foundations; the database, workers and agents are not started by this scaffold.

## Environment and credentials

The root `.env.example` documents future variable names; this starter does not auto-load it into FastAPI or Vite. Export variables in the shell or pass them through Docker Compose when needed. **Never commit `.env`**. Optional model-provider variable names are reserved for the future backend adapter; the current app does not invoke external LLMs. Do not paste real company data, tokens or proprietary code into unaudited AI services.

## Checks

```bash
cd services/api && python -m pytest
cd apps/web && npm run build
```

## Project map

```text
apps/web/                 React + TypeScript + Tailwind UI
services/api/app/         FastAPI, routes and future agent modules
services/worker/          Placeholder for background job processor
packages/contracts/       Cross-service API contracts
infra/                    Infrastructure conventions
assets/                   Approved visual references and logo assets
samples/                  Fictional demonstration data only
docs/es/                  Spanish architecture and UX specifications
docs/en/                  English architecture and UX specifications
.github/workflows/        CI for API tests and web build
AGENTS.md                 Rules for AI coding assistants and contributors
CONTRIBUTING.md           Branch, review and acceptance workflow
SECURITY.md               Safe handling and vulnerability reporting
```

## Roadmap (not yet implemented)

1. **P0:** organization/role boundaries, approved sample documents, basic RAG with citations, guided employee onboarding.
2. **P0:** code-review pipeline with static evidence, two specialist agents, reconciliation, human validation.
3. **P1:** persistent authorized memory, dashboard administration, observability and usage quotas.
4. **P2:** model adapters, optional private inference, controlled fine-tuning experiment (LoRA/QLoRA).

Any model adapters must be interchangeable. An advertised free-tier API **must not** be assumed private, unlimited or permanently free. Validate provider terms, region, retention and data protection requirements before use.

## Documentation

- [`docs/es/`](docs/es/) — especificaciones en español.
- [`docs/en/`](docs/en/) — technical specifications in English.
- [`AGENTS.md`](AGENTS.md) — requirements and non-negotiable rules for coding agents.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — branches and pull requests.

## License and third-party assets

No open-source license is granted at this stage; all rights remain with their respective owners until project maintainers choose and add a `LICENSE` file. Do not assume this repository or its visuals are freely reusable. External model terms and dependencies apply separately.
