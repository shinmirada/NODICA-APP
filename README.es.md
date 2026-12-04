# NÓDICA · Plataforma empresarial de agentes de IA

**Estado del paquete integrado:** 2 de diciembre de 2026 · **Base de revisión para Git** · **NO lista para producción ni fusionada automáticamente a GitHub**.

> Este ZIP une el **frontend avanzado React** entregado por el equipo visual con el backend de la fase 04 y la rama `feature/agents`, después de aplicar correcciones de seguridad y pruebas. No incluye `.git` ni dependencias instaladas; es una copia de trabajo, no un commit.
>
> English: [README.md](README.md).

## Qué hace NÓDICA

NÓDICA es una plataforma de **cuatro roles de IA**, creada mediante orquestación Python y modelos externos opcionales. **No se entrenó un LLM desde cero**:

- **Learning Core:** guía de capacitación con currículo y memoria temporal propia; no comparte su historial con los auditores.
- **Code Core:** coordinador de revisiones técnicas; decide qué auditores convocar y exige revisión humana.
- **Auditor de seguridad y auditor de calidad:** contextos independientes, extractos acotados y evidencias revisables.
- **Datos de empresa:** el backend deriva el ámbito organizacional del token, aplica permisos antes de recuperar documentos sintéticos y separa las políticas de la empresa demo de otras organizaciones.

## Estado verificable (NO confundir demo con producción)

| Componente | Disponible | Límite actual |
| --- | --- | --- |
| Web: React, TS, Vite, Tailwind, Monaco | Prototipo navegable avanzado en `apps/web/` | Flujos y datos simulados; no enlazados todavía con la API |
| FastAPI / Swagger | API y pruebas automatizadas | Desarrollo local |
| Code Core + auditores | Reglas locales y orquestación con adaptador de modelos | Modelos externos apagados sin autorización y claves; no hubo llamadas reales en las pruebas |
| Learning Core | Conversación temporal, currículo demo y delegación tipada | No hay memoria persistente ni aprendizaje personalizado corporativo |
| JWT HS256 / RBAC / ámbito de empresa | Base local con validaciones | No es OIDC/JWKS, SSO ni auditoría formal de seguridad |
| Filtro de egreso | Bloqueo heurístico de credenciales y direcciones de correo | No sustituye clasificación DLP ni garantiza bloquear todos los datos personales |
| Conocimiento documental | Búsqueda léxica y control de acceso por rol/organización; API de laboratorio opcional | No hay embeddings, vector DB ni documentos persistentes |
| Worker de demostración | Mitigación concurrente por `job_id` en un proceso | No hay deduplicación duradera entre procesos ni consumidor RabbitMQ conectado |
| RabbitMQ / gateway | Compose local y especificaciones | Sin despliegue productivo |

## Requisitos

Python **3.12+**, Node.js **22** (o versión compatible con los paquetes del frontend), npm, Git. Internet para instalar dependencias. No necesitas Docker ni claves de IA para las pruebas iniciales.

### Backend — Git CMD (Windows)

Desde la raíz de la carpeta descomprimida:

```cmd
cd services\api
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -e ".[dev]"
.venv\Scripts\python.exe -m pytest -q
set "NODICA_DEMO_TOKEN=TOKEN_ALEATORIO_LOCAL_SIN_PUBLICAR"
set "NODICA_ALLOW_EXTERNAL_LLM=false"
set "NODICA_ENABLE_DEMO_KNOWLEDGE_API=false"
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Genera antes un token seguro mediante `.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(32))"` y copia el resultado **solo en tu terminal**. Abre `http://127.0.0.1:8000/docs` y usa **Authorize** (`X-Nodica-Demo-Token`) en rutas demo. Salud pública: `/api/v1/health`.

### Frontend — otra terminal

```cmd
cd apps\web
npm ci
npm run build
npm run dev
```

Abre la dirección que indique Vite, normalmente `http://127.0.0.1:5173`. **Verás simulaciones locales; no se activará automáticamente el backend.**

## Endpoints

| Método y ruta | Función |
| --- | --- |
| `GET /api/v1/health` | Estado |
| `GET /api/v1/agents/status` | Agentes configurados, sin secretos |
| `POST /api/v1/training/ask` | Guía y sesión temporal |
| `POST /api/v1/training/delegate-review` | Delegación explícita al Core |
| `POST /api/v1/reviews/scan` | Escaneo estático |
| `POST /api/v1/reviews/council` | Coordinación con auditores independientes |
| `POST /api/v1/knowledge/documents` | Laboratorio de documentos (apagado por defecto, JWT admin, datos sintéticos) |
| `GET /api/v1/knowledge/search` | Consulta de materiales de laboratorio por permisos |
| `POST /api/v1/knowledge/retire` | Retirar una versión sintética (JWT admin) |

La API de laboratorio requiere `NODICA_ENABLE_DEMO_KNOWLEDGE_API=true` en **desarrollo**, un JWT HS256 de laboratorio correctamente emitido y `synthetic_data_confirmed=true`. **Nunca uses documentos privados reales**: el almacenamiento es temporal y los filtros son heurísticos.

## Lecturas para continuar

- [Informe de integración, correcciones y pruebas](docs/es/INTEGRACION_FASE05_RESULTADOS.md)
- [Guía del compañero / relevo técnico](docs/es/NODICA_Guia_Fusion_Y_Continuidad_v1.5.docx)
- [Arquitectura anterior](docs/es/NODICA_Arquitectura_Tecnica_ES.md)
- [Estado documentado en inglés](docs/en/INTEGRATION_PHASE05_STATUS.md)
- [Instrucciones de agentes](AGENTS.md)

## Prioridades siguientes

1. **P0:** despliegue seguro, OIDC/JWKS, identidad y permisos verificables con múltiples trabajadores y persistencia.
2. **P0:** pruebas adversariales, auditoría de prompt injection y control de egreso; no enviar código privado a proveedores sin autorización contractual.
3. **P1:** integrar frontend ↔ FastAPI (manteniendo los contratos), separar el enorme componente `App.tsx` y crear pruebas E2E.
4. **P1:** RAG vectorial con ACL de documentos y versiones, persistencia cifrada y retención.
5. **P2:** consumidor RabbitMQ real, reintentos durables, DLQ y transacciones de idempotencia; métricas, cuota monetaria real y gateway TLS.

**Advertencia:** los proveedores DeepSeek/Qwen son adaptadores configurables no certificados con cuentas reales. Las pruebas funcionan sin llamadas externas. La IA puede equivocarse y sus hallazgos nunca sustituyen una revisión humana.
