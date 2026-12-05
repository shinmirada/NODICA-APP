# NÓDICA — React frontend

> **Latest verified scope:** [English status](../../docs/en/CURRENT_MVP_STATUS.md) · [Estado en español](../../docs/es/ESTADO_ACTUAL_MVP.md). Browser-local features are not server-backed enterprise services.


The user interface is a React + TypeScript + Vite application with Monaco for read-only sample code review. It communicates with the local FastAPI backend; some workflows remain browser-local.

[Project README (English)](../../README.md) · [README en español](../../README.es.md) · [Judge workflow](../../docs/en/JUDGE_DEMO_GUIDE.md)

## Local startup

Node.js 22 recommended. Start **FastAPI first** and set the same private `NODICA_DEMO_TOKEN` in the **Vite process**. From `apps/web/`:

```cmd
set "NODICA_DEMO_TOKEN=THE_SAME_PRIVATE_BACKEND_TOKEN"
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Production build: `npm run build`; local dist preview: `npm run preview`. The Vite `/api` development proxy targets `http://127.0.0.1:8000` and attaches the demo token within Vite (not browser source code). No secrets should be committed or placed in `VITE_*` variables.

## API-backed screens

- **AI assistant / Learning Core** — `POST /api/v1/training/ask`: session-aware, source-grounded responses; external model use needs backend configuration and explicit synthetic-data consent. Language changes influence the request. If the available source corpus cannot support a query, the backend can abstain. This is expected.
- **Code review / Code Core** — `POST /api/v1/reviews/council`: static patterns and optional independent agents, source evidence, report and warnings. **No source code execution or automatic correction**.
- **Administration > AI services** — `GET /api/v1/agents/status`: reports configured providers/capabilities, not guaranteed availability or remaining quota.

## Browser-local screens

Learning progress, user profile, organization display, document library, demo invitations, certain policy edits, review decisions and activity are stored in browser-local state. They are **not** synchronized as real enterprise records. Editing or publishing browser-local documents does not update the server's authorized Learning Core sources. Browser role selections are **not** server authentication.

## Safe test questions

English:

> How should a new Horizon Labs employee request minimum access permissions?

Spanish:

> ¿Cómo solicito permisos para un nuevo empleado?

These prompts align with the **fictional** approved onboarding/privacy sources. Other questions may be answered, but unsupported questions can correctly receive an insufficient-sources response. Select the matching UI language and check both consent controls only if using authorized **synthetic** material with an external model.

For Code Core, use the bundled `metrics` sample. The `average` function divides by `values.length` without checking an empty array; inspect the static finding and (if authorized/configured) the Security, Quality and Primary agent reports.

See the [English demo guide](../../docs/en/JUDGE_DEMO_GUIDE.md) or [Spanish demo guide](../../docs/es/GUIA_DEMOSTRACION_JUECES.md). Use a browser window wide enough for the Monaco explorer and evidence panel. No semantic RAG, durable organizational permissions, or production audit trail is implied.
