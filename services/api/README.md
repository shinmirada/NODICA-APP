# NÓDICA API · Fase 04 (base demostrativa)

**Versión:** 0.3.0. **Lenguaje:** Python 3.12+; FastAPI, Pydantic, httpx, pruebas pytest.

## Servicios lógicos actuales

- `app/agent_engine/` — NÓDICA Code Core y auditores de código (`primary`, `security`, `quality`).
- `app/training_core/` — Learning Core realmente independiente (`training`), contexto pedagógico, currículo, memoria efímera y delegación explícita.
- `app/company_context/` — reglas y fuentes **ficticias** de demostración, de solo lectura.
- `app/messaging/` — contratos de eventos tipados y publicador RabbitMQ **opcional, no conectado a rutas**.
- `app/providers/` — adaptador HTTP a proveedores permitidos; no ejecuta herramientas.
- `app/auth/` — token local de demostración (NO seguridad empresarial).

## Instalación en Windows

```powershell
cd services/api
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e '.[dev]'
$env:NODICA_DEMO_TOKEN='un-token-largo-de-prueba'
python -m pytest -q
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Visita `http://127.0.0.1:8000/docs` para Swagger. Para pruebas de laboratorio elige `Authorize` e introduce el token de demo en `X-Nodica-Demo-Token`.

## Core de capacitación, memoria y evidencia

`POST /api/v1/training/ask` acepta `question`, `session_id` opcional, `allow_external=false` y `synthetic_data_confirmed=false`. Devuelve `mode`, `session_id`, `citations`, `policy_version`, `context_id` de invocación si hubo un LLM, y `warnings`. No existe upload de material: el currículo y las fuentes ficticias se definen en el servidor. El contexto de entrenamiento contiene la lección aprobada, reglas y los últimos tres turnos de la **misma sesión didáctica**; no recibe nada de los chats de los auditores.

`POST /api/v1/training/delegate-review` requiere un objeto `review` con el contrato `ReviewRequest`. Es **una petición explícita** de delegación, no una llamada autónoma decidida por un texto de la IA. Code Core devuelve el análisis y Learning Core solo conserva un resumen técnico breve en su sesión. En el MVP no se ejecuta ni modifica código.

El alias anterior `/api/v1/assistant/ask` sigue funcionando, ahora utilizando Learning Core (sin exponer `session_id` debido al contrato heredado). Para continuidad conversacional, utilizar `/api/v1/training/ask`.

## Modelos por rol, sin herencia de claves

El archivo `.env.example` muestra `NODICA_PRIMARY_*`, `NODICA_SECURITY_*`, `NODICA_QUALITY_*` y `NODICA_TRAINING_*`. Cada rol tiene configuración independiente y límites de salida diferentes. Se permite conexión a DeepSeek/Qwen **solo** con opción habilitada en el servidor, consentimiento explícito por solicitud y material sintético.

No se debe colocar API keys en Vite, en el navegador ni en GitHub. La selección de modelo y endpoint **no** son campos que el cliente pueda controlar. Sin credenciales propias del Learning Core, no se toman prestadas las credenciales del Code Core.

## Seguridad implantada / pendiente

**Implantada (demo):** Pydantic `extra=forbid`, límite de carga y rutas, token compartido local, prompts en archivos servidor, ausencia de herramientas de ejecución, salida de auditor con evidencia cotejada, memoria efímera por clave de sesión y alcance *de demostración*, API de agentes no confiable para datos reales.

**Pendiente (compañero):** usuario autenticado, tenant/ACL de documentos y memoria, secretos gestionados, consentimientos reales, cuotas y proveedor alternativo, RAG semántico autorizado, prompt-injection red team, auditoría segura, SAST, broker consumidor y gateway/TLS.

**Punto crítico:** la memoria de demostración usa el mismo principal para todos los portadores del token de prueba. No es aislamiento real entre usuarios. Nunca compartir el token de laboratorio ni subir datos reales. Tampoco se garantiza prevenir todas las inyecciones de prompt.

Lea `README_FASE04.md` y `docs/es/FASE_04_CORE_CAPACITACION_Y_MICROSERVICIOS.md` para integración y planificación.

## Integration hardening and synthetic knowledge lab (v1.5)

`GET /api/v1/health` and existing agent endpoints remain compatible. The optional laboratory at `/api/v1/knowledge/*` is OFF by default (`NODICA_ENABLE_DEMO_KNOWLEDGE_API=false`) and must never be enabled in production. It requires a valid test JWT, the `admin` role for mutations, explicit synthetic-data confirmation and an existing `org_id` claim. All tenant filtering is server-derived. Documents are in memory only (no semantic search or persistence).

Outbound provider requests are blocked on detectable PII/credential patterns, but this is NOT a complete DLP implementation. Worker duplicate suppression is limited to a single process; RabbitMQ still requires a transactional job journal, consumer and DLQ integration. See `../../docs/es/INTEGRACION_FASE05_RESULTADOS.md`.
