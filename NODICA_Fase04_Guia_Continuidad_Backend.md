# NÓDICA · Fase 04 — Guía de continuidad del backend

**Versión documental:** 1.4 · **Fecha de corte:** 24 de noviembre de 2026  
**Repositorio:** https://github.com/shinmirada/NODICA-APP  
**Rama de trabajo:** `feature/backend` · **Punto de referencia publicado:** `7bccc32`  
**Estado:** base de demostración en Python/FastAPI v0.3.0. **No es un sistema empresarial listo para producción.**

> **Para el compañero que continúa:** el código de la fase 04 **ya fue publicado**. No es necesario volver a copiar el ZIP, reemplazar las carpetas ni empezar un backend nuevo. Trabaja sobre `feature/backend`, verifica las pruebas y crea ramas de tarea pequeñas desde ahí.

## 1. Qué está hecho y qué no

| Área | Hecho en la base publicada | Todavía pendiente |
|---|---|---|
| API | FastAPI, Swagger y endpoints v1 | Autenticación empresarial, permisos, rate limiting real |
| Code Core | Coordinación de revisión, auditores de seguridad/calidad y reporte | Integración segura con modelos en una prueba real, SAST profundo |
| Learning Core | Agente independiente, currículo ficticio, sesión efímera y delegación explícita | Ingesta de manuales reales, RAG semántico, seguimiento persistente |
| Proveedores | Adaptadores HTTP configurables por rol | Claves propias, pruebas reales, cuotas, fallbacks, control de costos |
| RabbitMQ | Contrato de evento, publicador opcional y compose de laboratorio | Consumidor, DLQ, idempotencia, seguridad operacional |
| Gateway | Documento de diseño | Proxy perimetral, TLS, autenticación y despliegue |
| Frontend | Prototipo React publicado en `feature/frontend` | Integración API/UI; no se desarrolla en esta rama |

**Verificado por el equipo en Windows:** Python 3.12.10, instalación editable, **46 pruebas aprobadas**, Swagger abierto, rama `feature/backend` publicada y limpia, commit `7bccc32`. Las pruebas utilizaron modelos simulados; **no** prueban facturación, cuotas o disponibilidad real de DeepSeek/Qwen.

## 2. Cómo obtener el repositorio — Git CMD (Windows)

**Si es tu primera vez en este equipo:**

```cmd
cd "%USERPROFILE%\Desktop"
git clone https://github.com/shinmirada/NODICA-APP.git
cd NODICA-APP
git fetch origin
git switch --track origin/feature/backend
git branch --show-current
git log -1 --oneline
```

> Si la carpeta ya existe y has clonado previamente, **no vuelvas a clonar ni borres nada**. En la raíz del repositorio ejecuta `git status --short`; si está limpio, `git fetch origin`, `git switch feature/backend` y `git pull --ff-only origin feature/backend`. Si la rama local no existe: `git switch --track origin/feature/backend`.

El commit de referencia es `7bccc32`. Pueden existir commits posteriores; no fuerces `reset` para regresar a él. Si `git status` muestra cambios ajenos, resuélvelos antes de cambiar de rama.

**Estructura importante:**

```text
NODICA-APP/
├─ apps/web/                     # Frontend React (trabajo de otra rama)
├─ services/api/                # Backend FastAPI y agentes
│  ├─ app/agent_engine/         # Code Core y auditores
│  ├─ app/training_core/        # Learning Core y sesiones
│  ├─ app/company_context/      # Contexto ficticio de demo
│  ├─ app/providers/            # Adaptador de modelos por rol
│  ├─ app/auth/                 # Guardia con token SOLO demo
│  ├─ app/messaging/            # Contratos y publisher opcional
│  ├─ app/routes/               # Endpoints HTTP
│  ├─ tests/                    # Pytest
│  ├─ pyproject.toml
│  └─ .env.example              # Plantilla, nunca secretos reales
├─ services/worker/             # Estructura/documentación, consumidor pendiente
├─ packages/contracts/         # Ejemplos JSON y contratos de integración
├─ infra/rabbitmq/             # Compose local opcional
├─ infra/gateway/              # Diseño del gateway
├─ docs/es/                    # Arquitectura y continuidad en español
└─ README_FASE04.md             # Este archivo
```

## 3. Preparación exacta — Git CMD, sin mezclar con PowerShell

Requisito recomendado: **Python 3.12**, instalado junto a otras versiones si hace falta. Primero `py --list-paths`. Los comandos siguientes se ejecutan **desde la raíz del clon**:

```cmd
cd services\api
py -3.12 -m venv .venv
.venv\Scripts\python.exe --version
.venv\Scripts\python.exe -m pip install -e ".[dev]"
.venv\Scripts\python.exe -m pytest -q
.venv\Scripts\python.exe -m compileall -q app
```

Resultado de referencia: `46 passed`; pueden aparecer advertencias de compatibilidad, que deben analizarse sin ocultarlas. `.venv/` está excluida de Git y **nunca debe subirse**.

### 3.1 Configurar un token de demostración

En **la misma terminal de Git CMD** en la que iniciarás el servidor:

```cmd
.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(32))"
set "NODICA_DEMO_TOKEN=PEGA_AQUI_EL_TOKEN_ALEATORIO_GENERADO"
set "NODICA_ALLOW_EXTERNAL_LLM=false"
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

No pegues el token verdadero en GitHub, capturas públicas o informes. El token se configura por proceso y **`.env.example` no se carga automáticamente**. Para detener el servidor, pulsa `Ctrl + C`.

Abrir `http://127.0.0.1:8000/docs`. `GET /api/v1/health` es público. Los demás endpoints de demostración protegidos requieren `X-Nodica-Demo-Token`; en Swagger usa **Authorize**. Si olvidas definir el token en el servidor, los endpoints protegidos responderán **503**; si el token enviado no coincide, **401**.

### 3.2 Si prefieres PowerShell

La sintaxis no es igual a CMD. En la terminal donde iniciarás el servidor: `$env:NODICA_DEMO_TOKEN='TOKEN_GENERADO'` y `$env:NODICA_ALLOW_EXTERNAL_LLM='false'`. Puedes ejecutar `./.venv/Scripts/python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000` sin activar el entorno. No copies `$env:` en Git CMD.

## 4. Pruebas funcionales manuales — sin gastar en API

**Todas las pruebas siguientes usan datos sintéticos.** Antes de hacerlas, arranca Uvicorn según §3.1. En Swagger selecciona **Authorize**, pega el token y usa **Try it out**.

**A. Salud:** `GET /api/v1/health` → HTTP 200.

**B. Estado de agentes:** `GET /api/v1/agents/status` → confirma `semantic_rag: false`, `enterprise_authentication: false`, `queue_enabled: false` y rol `training` independiente.

**C. Guía de capacitación:** `POST /api/v1/training/ask`:

```json
{
  "question": "Como solicito permisos al iniciar?",
  "allow_external": false,
  "synthetic_data_confirmed": false
}
```

Debe devolver `session_id`, `mode`, `citations` y respuesta didáctica con material ficticio. Para continuar **la misma conversación**, envía el `session_id` recibido en otra solicitud a `/training/ask`. Sin él empieza otra sesión. La memoria es temporal, no multiusuario ni persistente.

**D. Escaneo local:** `POST /api/v1/reviews/scan`:

```json
{
  "files": [{"path": "src/demo.py", "content": "value = eval(input())"}],
  "focus": "security",
  "allow_external": false,
  "synthetic_data_confirmed": false
}
```

Comprueba `mode: static_only`, `executed_code: false` y hallazgos etiquetados para revisión humana. Un resultado sin hallazgos **no certifica seguridad**.

**E. Consejo técnico:** `POST /api/v1/reviews/council` con el mismo objeto. Comprueba `agent_reports` y que el Core no entregue una aprobación automática; los modelos externos son opcionales y están apagados.

**F. Delegación guía → Core:** `POST /api/v1/training/delegate-review`:

```json
{
  "review": {
    "files": [{"path": "src/demo.py", "content": "value = eval(input())"}],
    "focus": "security",
    "allow_external": false,
    "synthetic_data_confirmed": false
  }
}
```

Debe retornar `delegated_to`, `result` y `human_review_required: true`, sin compartir los historiales internos entre agentes.

**G. Validación adversarial local:** prueba un token erróneo (401), falta de token en servidor (503), una ruta de archivo `../secreto.py` (422) y un campo `system_prompt` añadido al JSON (422). Documenta el resultado sin incluir secretos.

## 5. Qué arquitectura está realmente implementada

- **Learning Core**: contexto pedagógico, currículo, proveedor propio (`NODICA_TRAINING_*`) y memoria de demostración separada. Solo puede solicitar revisión técnica mediante una acción tipada, autorizada por el cliente de la API.
- **Code Core**: coordina revisión, compara evidencia, reúne informes de seguridad y calidad y devuelve decisión de **revisión humana**; no ejecuta código.
- **Auditor de seguridad**: prompt y contexto acotados; enfocado en riesgos de seguridad.
- **Auditor de calidad**: prompt y contexto acotados; enfocado en diseño, patrones y mantenibilidad.
- **Proveedor por rol**: `NODICA_PRIMARY_*`, `NODICA_SECURITY_*`, `NODICA_QUALITY_*`, `NODICA_TRAINING_*`. No se prestan claves entre roles. Sin configuración suficiente, la API debe identificar el modo local en lugar de inventar auditorías de LLM.

El contexto empresarial de prueba está en `app/company_context/demo.json`. Es **ficticio** y de solo lectura. Los prompts del servidor son código de configuración, no contenido que un usuario pueda redefinir en una solicitud.

**Controles existentes:** esquema Pydantic estricto (`extra=forbid`), límites de archivos y tamaño, comprobación de evidencia por archivo/línea, rechazo básico de rutas inseguras, egress LLM desactivado por defecto, ausencia de herramientas de ejecución autónoma.

**Límites importantes:** el token de demo no identifica usuario ni empresa; no hay OIDC/JWT, ACL empresarial, RAG semántico, persistencia protegida ni garantías absolutas frente a inyección de instrucciones. **Nunca cargar documentos reales, código sensible, claves ni datos personales** en este estado.

## 6. Plan de trabajo para el compañero (Responsable B)

Trabajar en pequeños PR, preferiblemente desde una rama corta basada en `feature/backend`, sin sobrescribir los cambios del otro responsable.

### P0-A — Identidad, autorización y límites entre empresas

**Punto de entrada:** `app/auth/demo_guard.py`, `app/routes/agents.py`, `app/routes/training.py`, `app/training_core/memory.py`, `app/company_context/registry.py`.

1. Definir identidad de usuario y organización verificable en el servidor (OIDC/JWT con validación de firma, issuer, audiencia, expiración).
2. Aplicar permisos por rol y empresa en rutas, sesiones, memoria y fuentes. El identificador de empresa se deriva del token validado, **no del body del usuario**.
3. Sustituir el token de laboratorio para el flujo empresarial, sin romper el modo demo separado.
4. Crear pruebas de acceso cruzado: usuario/empresa A no lee recursos B; repetir con sesiones, documentos y delegación.

**Aceptación:** tests de denegación en todos los recursos; ningún tenant externo puede seleccionar por sí mismo otro tenant.

### P0-B — Seguridad de agentes, prompts y datos

**Punto de entrada:** `app/core/data_guard.py`, `app/agent_engine/contexts.py`, `app/training_core/context.py`, `app/providers/gateway.py`.

1. Mantener prompts y políticas en el servidor con versión auditada; tratar documentos/código/outputs de modelos como datos no confiables.
2. Validar inputs y outputs por contrato; no convertir cadenas devueltas por LLM en ejecución de herramientas.
3. Establecer restricciones de egreso y filtrado de credenciales/PII antes de llamar APIs externas; evitar logs de secretos o texto íntegro sensible.
4. Probar inyección de instrucciones desde snippets, documentos y reportes secundarios; medir y registrar fallos sin prometer protección perfecta.

**Aceptación:** batería adversarial reproducible y cero ejecución de operaciones no autorizadas.

### P1-A — Conectores DeepSeek / Qwen y resiliencia

**Punto de entrada:** `app/providers/gateway.py` y `services/api/.env.example`.

1. Usar claves **solo en servidor**, diferentes configuraciones por `PRIMARY`, `SECURITY`, `QUALITY` y `TRAINING`.
2. Verificar con cada proveedor modelos, región, precio, política de datos, disponibilidad y límites vigentes antes de activarlos.
3. Integrar timeout, detección de 429, reintentos acotados con backoff y presupuesto por rol / solicitud; registrar uso y costos sin exponer secretos.
4. Si falla un auditor, devolver estado degradado y evidencia faltante. **No inventar hallazgos ni prestar automáticamente al auditor la clave/presupuesto del principal**.
5. Permitir fallback solo mediante política explícita, opt-in y proveedor autorizado para ese tipo de datos; probar sin servicios externos usando mocks.

**Aceptación:** pruebas de timeout, 429, respuestas malformadas y proveedor ausente; límites monetarios y de tokens verificables.

### P1-B — RAG empresarial seguro

**Punto de entrada:** `app/company_context/`, `app/retrieval/`, `app/training_core/`.

1. Diseñar ingesta validada y versionada de documentos, sin ejecutar contenido; escaneo, tamaño, tipo y metadatos de origen.
2. Indexar por empresa y recurso con ACL; **filtrar permisos antes de recuperar o enviar pasajes**.
3. Adjuntar citas, versión y trazabilidad en respuestas; retirar fuentes desactualizadas y prevenir filtraciones entre empresas.
4. Pruebas con corpus sintético multiempresa: un empleado no encuentra material de otras organizaciones.

**Aceptación:** consultas cruzadas no devuelven contenido prohibido; citas resolubles y versiones correctas.

### P2 — Mensajería e infraestructura (cuando haga falta)

**Punto de entrada:** `app/messaging/contracts.py`, `app/messaging/rabbitmq.py`, `services/worker/`, `infra/rabbitmq/`, `infra/gateway/`.

1. RabbitMQ **no se necesita para cada mensaje de chat**. Reservarlo para ingesta documental y auditorías extensas.
2. Implementar worker consumidor, acknowledgements, cola de fallos (DLQ), retries controlados e idempotencia por `job_id`.
3. Enviar en la cola solo identificadores de recurso y referencias, nunca prompts, claves, código o historiales.
4. Incorporar gateway TLS, autenticación, rate limits, trazas con redacción y despliegue endurecido.

**Aceptación:** un mensaje redeliver no duplica efectos; caída/reinicio no pierde trabajos confirmados; servicios no exponen puertos internos a internet.

## 7. Trabajo paralelo y reglas de Git

- **Responsable A (motor):** flujo del guía, sesiones, currículo, orquestador, contratos para el frontend y pruebas funcionales.
- **Responsable B (continuidad):** identidad/ACL, seguridad adversarial, proveedores/fallback/costos, RAG autorizado y mensajería.
- No modificar `apps/web/` desde backend sin un acuerdo explícito. No fusionar directamente la rama completa a `main` antes de revisión conjunta.
- Para una tarea nueva, desde la raíz: `git status --short`, `git switch feature/backend`, `git pull --ff-only origin feature/backend`, `git switch -c feature/backend-auth` (ejemplo). Al terminar: pruebas, `git add` con rutas específicas, `git commit`, `git push -u origin feature/backend-auth` y abrir PR hacia `feature/backend`.
- Antes de commit: `git diff --check`, `git status --short`, `git diff --cached --stat`. Nunca subir `.venv/`, `.env`, tokens, código privado de empresas ni carpetas generadas.
- Cambios en OpenAPI / contratos deben coordinarse con frontend. Toda funcionalidad marcada como pendiente debe seguir declarándose pendiente hasta pruebas verificables.

## 8. Problemas frecuentes

| Síntoma | Comprobación y solución |
|---|---|
| `py -3.12` no existe | `py --list-paths`; instalar Python 3.12 sin desinstalar otras versiones |
| `No module named pytest` | Instalar `-e ".[dev]"` usando **el Python de `.venv`** |
| Swagger abre pero API devuelve 503 | Configurar `NODICA_DEMO_TOKEN` en **la terminal del servidor** antes de arrancar |
| HTTP 401 | Verificar `Authorize` o cabecera `X-Nodica-Demo-Token` |
| HTTP 422 | Revisar campos obligatorios, límites y rutas POSIX relativas; la API rechaza campos inesperados |
| El guía olvida conversación | Reutilizar `session_id`; las sesiones son efímeras y se pierden al reiniciar |
| No contestan DeepSeek/Qwen | Normal en modo local. Comprobar que **no** se activaron conexiones externas por accidente |
| `git status` muestra `.venv/` | Detenerse: corregir `.gitignore` antes de hacer `git add` |
| Código del frontend no aparece | Estás en la rama `feature/backend`; el trabajo React actualizado vive en `feature/frontend` |

## 9. Primeras acciones recomendadas para B

1. Clonar, cambiar a `feature/backend` y confirmar commit `7bccc32` o uno posterior válido.
2. Instalar Python 3.12; ejecutar `pytest -q` (base publicada: **46/46 aprobadas**) y abrir Swagger.
3. Probar con datos sintéticos `/training/ask`, `/reviews/scan` y `/training/delegate-review`.
4. Abrir una rama `feature/backend-auth` y trabajar primero en **P0 identidad y ACL**.
5. Abrir PR pequeño con pruebas adversariales y documentación de limitaciones; solo después avanzar a conectores reales y RAG.

**Lectura complementaria dentro del repositorio:** `services/api/README.md`, `services/api/AGENTS.md`, `docs/es/FASE_04_CORE_CAPACITACION_Y_MICROSERVICIOS.md`, `docs/es/CONTRATO_DELEGACION_CONTEXTOS.md` y `packages/contracts/`.

---

**Advertencia:** este repositorio es una base experimental. La aprobación de una auditoría requiere confirmación humana y herramientas verificables. La documentación no sustituye una auditoría de seguridad externa ni autoriza procesar información empresarial real.
