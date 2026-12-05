# NÓDICA API — FastAPI backend

> **Latest verified scope:** [English status](../../docs/en/CURRENT_MVP_STATUS.md) · [Estado en español](../../docs/es/ESTADO_ACTUAL_MVP.md). Distinguish demo JWT/tenant foundations from production security.


Python 3.12+, FastAPI, Pydantic, pytest. **Hackathon MVP, not production software.**

[English overview](../../README.md) · [Resumen en español](../../README.es.md) · [Judge demo guide](../../docs/en/JUDGE_DEMO_GUIDE.md)

## Architecture

- `app/training_core/` — independent **Learning Core**, source-grounded answers, limited in-memory session context and optional model provider. Its credentials and history are not inherited from Code Core.
- `app/agent_engine/` — **Code Core** with a Primary synthesizer and independently configured Security/Quality auditors.
- `app/reviews/` — deterministic static pattern checks, not code execution.
- `app/company_context/demo.json` — versioned **synthetic** onboarding, privacy and secure-development sources. The editable React Documents library does not rewrite or re-index this corpus.
- `app/providers/` — bounded HTTP calls to configured providers; no arbitrary browser-provided provider URLs or tool execution.
- `app/auth/` and `app/tenants/` — development/demo token and limited tenant-aware controls, **not enterprise identity certification**.
- `app/messaging/` — prototype event contracts; no integrated production RabbitMQ consumer.

## Windows development (CMD)

From repository root:

```cmd
cd services\api
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -e ".[dev]"
set "NODICA_DEMO_TOKEN=YOUR_OWN_RANDOM_PRIVATE_TOKEN"
set "NODICA_ALLOW_EXTERNAL_LLM=false"
.venv\Scripts\python.exe -m pytest -q
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Test-only static features do not require external API keys. The frontend requires its own Vite terminal configured with the **same demo token**. Swagger: `http://127.0.0.1:8000/docs`; public health check: `/api/v1/health`. Generate secrets locally, never save them in committed files.

## Routes used by the web UI

| Endpoint | Purpose |
| --- | --- |
| `POST /api/v1/training/ask` | Independent training assistant with citations, session and guarded optional LLM |
| `POST /api/v1/reviews/scan` | Deterministic static review |
| `POST /api/v1/reviews/council` | Source review with optional Security, Quality and Primary agent reports |
| `GET /api/v1/agents/status` | Backend capability and configured-provider status |
| `GET /api/v1/health` | Health check |

Other laboratory endpoints may exist but are **not** a supported production organizational document management service. The `/api/v1/knowledge/*` experimental routes are disabled by default and restricted to synthetic test workflows.

## Language and retrieval

The request contracts support an EN/ES response preference; prompts ask model agents to respond in the selected language. Retrieving supporting sources is lexical/deterministic with bilingual matching improvements in the local integration, **not semantic RAG or unconstrained open-web question answering**. Original source texts and identifiers can remain Spanish, even when the response is requested in English.

Recommended synthetic training questions:

- `How should a new Horizon Labs employee request minimum access permissions?`
- `¿Cómo solicito permisos para un nuevo empleado?`

Questions unrelated to approved sources can correctly return an abstention even if the external provider and two consent flags are enabled. The backend is source-grounded by design.

## Optional external models

`NODICA_ALLOW_EXTERNAL_LLM` is off by default. For approved synthetic test material only, configure the Training provider independently of Primary, Security and Quality in **backend process environment variables**. Groq is one supported option; `scripts/Configurar_Consejo_Groq.ps1` prompts for the three Code Core keys in a PowerShell process. It does **not** configure the Training key. Provider rate limits and external outages can affect results; multiple API keys do not increase an organization's free quota.

External calls require server enablement **and** per-request `allow_external` and `synthetic_data_confirmed`. Suspected secrets/PII can be blocked heuristically, but the filter is not comprehensive DLP. No real confidential code should be supplied.

## Known limitations

No production OAuth/OIDC/JWKS, enterprise authorization and retention, authenticated content ingestion, semantic vector DB, durable multi-worker deduplication, active RabbitMQ consumer, TLS gateway, automated patching, source execution, full prompt-injection immunity, or third-party security certification. Static matches and agent hypotheses must be reviewed by a human.

At a local integration checkpoint the user reported **125 passed** Python tests with one deprecation warning. Run the suite again on any deployment target; this number is not a guarantee for future changes.
