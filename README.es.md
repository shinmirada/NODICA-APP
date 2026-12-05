# NÓDICA — Plataforma de agentes de IA empresarial

**MVP para SLAY HACKS 2026**

**Estado:** prototipo integrado React + FastAPI, validado localmente con datos sintéticos. **No está listo para producción.**

**Rama de trabajo:** [`integration/nodica-v1.5`](https://github.com/shinmirada/NODICA-APP/tree/integration/nodica-v1.5)

[English](README.md) · [Guía de evaluación](docs/es/GUIA_DEMOSTRACION_JUECES.md) · [Judge demo guide](docs/en/JUDGE_DEMO_GUIDE.md)

[Estado verificado del MVP](docs/es/ESTADO_ACTUAL_MVP.md) · [Índice documental](docs/es/README.md) · [Estado en inglés](docs/en/CURRENT_MVP_STATUS.md)

**Origen de la entrega:** el MVP se desarrolló en `integration/nodica-v1.5`. Su publicación en `main` se gestiona mediante un pull request revisado; consulta el historial de commits para identificar la versión vigente de la rama principal. Los documentos históricos de `docs/` no sustituyen este estado verificado.

## Qué es NÓDICA

NÓDICA integra dos flujos independientes de asistencia mediante IA:

- **Learning Core:** mentor de incorporación y consulta de políticas. Recupera fragmentos aprobados de documentación **sintética** y, con autorización, utiliza un LLM para explicar su contenido y aportar referencias. Puede abstenerse si no existen fuentes suficientes. Admite español e inglés.
- **Code Core:** revisa código en modo **solo lectura**, combinando reglas estáticas con opiniones opcionales de los auditores de **Seguridad** y **Calidad**. Un agente **Principal** sintetiza sus informes; la decisión final y su justificación corresponden a una persona.

Tecnologías: **React, TypeScript, Vite, Monaco, Python, FastAPI y Pydantic**. Es posible configurar Groq y otros proveedores admitidos en el backend. Tener claves separadas para cada rol no multiplica la cuota global gratuita del proveedor.

## Funcionalidad demostrable y límites

| Área | Disponible en el MVP | Límite reconocido |
| --- | --- | --- |
| Inicio / capacitación | Ruta de cinco módulos y progreso en el navegador | Sin seguimiento persistente en un servidor por usuario |
| Asistente IA | Endpoint `/api/v1/training/ask`, sesiones, fuentes y LLM opcional | Búsqueda por fuentes aprobadas; no RAG semántico; puede abstenerse |
| Revisión de código | `/api/v1/reviews/council`, escáner estático, agentes y evidencias | No ejecuta ni modifica el código; hallazgos sujetos a validación |
| Reporte y revisión humana | Confirmación o descarte, justificación e historial visible | Decisiones guardadas localmente; no auditoría corporativa formal |
| Documentos / administración | Biblioteca y administración navegables; estado de agentes consultado a la API | Muchas modificaciones son locales al navegador |
| Idioma | Interfaz EN/ES y solicitudes de respuesta con idioma seleccionado | Algunos títulos de fuentes y sesiones previas conservan su idioma original |

**No confundir una pantalla con un servicio de producción:** faltan identidad OIDC/SSO, persistencia empresarial, RAG semántico, aislamiento empresarial integral, un consumidor RabbitMQ durable y un sistema DLP completo. Un agente marcado como «configurado» no garantiza que la API externa tenga servicio o cuota disponible.

## Ejecución local — Windows CMD

Requisitos: Python 3.12+, Node.js compatible (recomendado Node 22), npm y Git. Para ejecutar pruebas y escaneo estático **no necesitas claves de IA**.

**Terminal 1, FastAPI**, desde la raíz del repositorio:

```cmd
cd services\api
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -e ".[dev]"
set "NODICA_ALLOW_EXTERNAL_LLM=false"
set "NODICA_DEMO_TOKEN=TU_TOKEN_ALEATORIO_PRIVADO"
.venv\Scripts\python.exe -m pytest -q
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Puedes generar un token local con `.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(32))"`. No lo publiques ni lo subas al repositorio.

**Terminal 2, React**, desde la raíz del repositorio:

```cmd
cd apps\web
set "NODICA_DEMO_TOKEN=EL_MISMO_TOKEN_PRIVADO_DEL_BACKEND"
npm ci
npm run dev
```

Abre `http://127.0.0.1:5173`. El proxy de Vite envía solicitudes `/api` a `127.0.0.1:8000` y agrega el token en el servidor de desarrollo. **React por sí solo no inicia FastAPI ni habilita las consultas reales.**

**IA externa opcional:** configura claves y modelos en el **entorno del backend**, activa `NODICA_ALLOW_EXTERNAL_LLM=true` solo para material autorizado y completamente ficticio y acepta las casillas en la interfaz. El script `services/api/scripts/Configurar_Consejo_Groq.ps1` solicita de forma oculta las tres claves de Code Core, pero la clave independiente de Training se configura por separado. No incluyas claves en React, en la documentación ni en Git.

## Preguntas recomendadas para los jueces

**Inglés:**

> How should a new Horizon Labs employee request minimum access permissions?

**Español:**

> ¿Cómo solicito permisos para un nuevo empleado?

Son ejemplos **ya observados en el flujo local**, no preguntas únicas ni comandos obligatorios. El corpus aprobado incluye incorporación, permisos mínimos, seguridad de datos y revisión de código. Si la pregunta excede las fuentes, NÓDICA puede abstenerse. La biblioteca editable de **Documentos** permanece en el navegador y **no alimenta automáticamente** las fuentes de Learning Core.

**Para Code Core:** utiliza la muestra `metrics`, abre `src/utils/metrics.ts` y revisa `return total / values.length`; puede generar una advertencia por arreglo vacío. Con las claves configuradas y consentimiento explícito, solicita también el consejo de agentes y muestra la evidencia, la síntesis y la decisión humana.

**Validaciones locales comunicadas:** 125 pruebas Python aprobadas, un aviso de depreciación y compilación Vite/TypeScript satisfactoria. No equivalen a certificación de seguridad ni a despliegue de producción.

## Estructura y documentación

- [`apps/web/`](apps/web/) — interfaz, Monaco, navegación y cliente FastAPI. [README frontend](apps/web/README.md).
- [`services/api/`](services/api/) — backend, fuentes sintéticas, scanner y agentes. [README API](services/api/README.md).
- [`services/api/app/company_context/demo.json`](services/api/app/company_context/demo.json) — fuentes ficticias aprobadas que consulta el servidor.
- [`docs/es/`](docs/es/) y [`docs/en/`](docs/en/) — arquitectura, decisiones e informes previos. Los documentos de **fase 05 son históricos**; algunos describen un frontend todavía desconectado y no representan el estado actual.

**Guía de grabación y pruebas:** [GUIA_DEMOSTRACION_JUECES.md](docs/es/GUIA_DEMOSTRACION_JUECES.md).

NÓDICA no ejecuta código de terceros ni corrige archivos automáticamente. Las conclusiones del modelo son orientativas y requieren revisión humana; utiliza exclusivamente datos sintéticos autorizados.
