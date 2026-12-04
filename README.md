# NÓDICA · Enterprise AI Agent Platform

**Integration package status:** December 2, 2026. This is a **working-tree delivery, not a Git merge**. The advanced React/Monaco frontend from the original teammate submission is preserved, and the backend combines the Phase-04 foundation with the `feature/agents` contribution plus hardening fixes. **Not production-ready.**

[Leer en español](README.es.md).

## System overview

- **Learning Core** has its own curriculum, session history and optional training-provider credentials.
- **Code Core** coordinates **security** and **quality** specialist agents; neither specialist inherits the coordinator's or the other's conversation.
- **Enterprise scope** is derived server-side from verified JWT claims; authorization precedes synthetic document search.
- **Provider gateway** permits DeepSeek/Qwen with explicit opt-in and no user-defined model URLs or tools; external LLM use is OFF by default.
- **Worker prototype** suppresses concurrent duplicate execution **inside one process only**. No durable multi-worker exactly-once processing or connected RabbitMQ consumer exists.
- **Advanced frontend** in `apps/web/` is a local interactive mock (React/TS/Vite/Monaco); it is not connected to FastAPI yet.

## Local development

From `services/api/` on Windows Git CMD:

```cmd
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -e ".[dev]"
.venv\Scripts\python.exe -m pytest -q
set "NODICA_DEMO_TOKEN=YOUR_RANDOM_LOCAL_TOKEN"
set "NODICA_ALLOW_EXTERNAL_LLM=false"
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Create a random local token with `python -c "import secrets; print(secrets.token_urlsafe(32))"`; do not commit it. Browse `http://127.0.0.1:8000/docs` and authorize with the demo header. The public health endpoint is `/api/v1/health`.

From `apps/web/` in another terminal:

```cmd
npm ci
npm run build
npm run dev
```

See [Spanish guide](README.es.md) for the complete route table, implementation status and known limitations. Important details: `docs/en/INTEGRATION_PHASE05_STATUS.md`, `docs/es/INTEGRACION_FASE05_RESULTADOS.md`, `AGENTS.md`.

### Explicit limitations

Demo-only JWT HS256 is not OIDC/JWKS; lexical retrieval is not semantic RAG; in-memory data is not production persistence; the worker has no actual broker consumer; the frontend interactions are simulated. Egress detection is heuristic, not a complete DLP solution. No real provider connection or private enterprise data has been validated in the test suite. All findings need human review.
