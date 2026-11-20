# NÓDICA · Plataforma empresarial de agentes de IA

**Estado:** repositorio inicial / pre-MVP. Incluye una base ejecutable de interfaz web y una API con endpoint de salud. La autenticación, la separación por empresa, el RAG, la incorporación y la revisión multiagente de código son **funcionalidades previstas; todavía no están implementadas**.

> **Idioma:** Español (este documento) · **Language:** [English](README.md)

NÓDICA propone una plataforma que acompaña a colaboradores nuevos, responde preguntas apoyándose en documentación autorizada de su empresa y ayuda a revisar código con evidencia verificable. El valor propio es un **sistema de agentes orquestados en Python**, basado en modelos ya existentes: **no** es un LLM entrenado desde cero.

## Arquitectura y estado inicial

| Capa | Ruta | Tecnología | Estado |
| --- | --- | --- | --- |
| Interfaz | `apps/web/` | React, TypeScript, Vite, Tailwind | Panel base y estado real de la API |
| API | `services/api/` | Python 3.12+, FastAPI | `/health` y `/api/v1/health` |
| Agentes | `services/api/app/agent_engine/` | Python; LangGraph opcional | Solo estructura |
| Proveedores | `services/api/app/providers/` | Futuras APIs DeepSeek/Qwen | Solo estructura, sin llamadas |
| Conocimiento | `services/api/app/retrieval/` | Futuro PostgreSQL/pgvector | Solo estructura |
| Trabajos | `services/worker/` | Futuro Redis/RQ | Solo estructura |
| Contratos | `packages/contracts/` | Esquemas de API | JSON de salud de ejemplo |
| Infraestructura | `infra/`, `compose.yaml` | Docker Compose | Dos servicios de desarrollo |

Los documentos de `docs/` definen el producto objetivo; **no** describen una plataforma ya desplegada ni contienen datos corporativos reales.

## Inicio rápido en Windows PowerShell

Requisitos: **Node.js 22.12+**, npm, **Python 3.12+**, Git.

**Terminal 1 — API:**

```powershell
cd services/api
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Si `py -3.12` no está disponible y tienes Python 3.12 o superior, usa `python -m venv .venv`.

**Terminal 2 — interfaz:**

```powershell
cd apps/web
npm install
npm run dev
```

Interfaz: <http://localhost:5173> · API: <http://localhost:8000/api/v1/health> · Swagger: <http://localhost:8000/docs>.

**Opción Docker:**

```bash
docker compose up --build
```

Para detenerlo: `docker compose down`. No se levantan bases de datos ni modelos de IA en esta base inicial.

## Comprobaciones

```bash
cd services/api && python -m pytest
cd apps/web && npm run build
```

## Organización del repositorio

```text
apps/web/                Frontend React y sistema visual
services/api/app/        FastAPI y módulos futuros de agentes
services/worker/         Futuro procesamiento asíncrono
packages/contracts/      Contratos entre aplicaciones
infra/                   Configuración y documentación operativa
assets/                  Recursos visuales propios o autorizados
samples/                 Datos sintéticos de demostración
docs/es/                 Documentación en español
docs/en/                 Documentación en inglés
.github/workflows/       Pruebas automáticas en CI
AGENTS.md                Reglas para asistentes de programación
CONTRIBUTING.md          Ramas, cambios y pull requests
SECURITY.md              Seguridad y reporte de problemas
```

## Evolución prevista

1. **P0:** empresas, roles y documentos sintéticos autorizados; RAG con citas y mentor de incorporación.
2. **P0:** revisión de código con pruebas estáticas, dos jueces, árbitro y confirmación humana.
3. **P1:** memoria delimitada, panel administrativo, auditoría y cuotas.
4. **P2:** más proveedores, inferencia privada y experimento opcional de LoRA/QLoRA.

El archivo `.env.example` de la raíz documenta variables futuras; esta base no lo carga automáticamente en FastAPI ni Vite. Define variables en la terminal o en Docker Compose cuando corresponda.

Los proveedores de IA serán configurables; que una API ofrezca planes gratuitos no garantiza privacidad, disponibilidad o uso ilimitado.

## Documentación

- [`docs/es/`](docs/es/): documentación de producto y diseño en español.
- [`docs/en/`](docs/en/): technical documentation in English.
- [`AGENTS.md`](AGENTS.md): reglas vinculantes para asistentes de programación.
- [`CONTRIBUTING.md`](CONTRIBUTING.md): flujo de trabajo del equipo.

## Licencia

No se ha elegido todavía una licencia de código abierto. Hasta incorporar un archivo `LICENSE`, no se concede permiso general de reutilización del código ni de los recursos visuales. Se respetarán las licencias de dependencias y modelos de terceros.
