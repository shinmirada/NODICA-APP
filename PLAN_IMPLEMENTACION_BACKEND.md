# NÓDICA · Plan de Implementación Backend (desde el punto 8)

**Fecha:** 2026-12-02  
**Base de referencia:** `NODICA_Fase04_Guia_Continuidad_Backend.md` (puntos 8, 9 y plan de trabajo)  
**Rama actual observada:** `feature/agents` (estructura Fase 04 en `services/api/app/`)  
**Estado:** Base experimental FastAPI v0.3.0 con datos sintéticos. No es un sistema listo para producción.

---

## Fase 0 — Verificación de entorno y línea base (Puntos 8 y 9.1–9.3)

Antes de implementar nuevas funcionalidades, validar el entorno local y evitar los problemas frecuentes documentados en el punto 8:

1. **Validar rama y limpieza de Git:**
   - Confirmar rama de trabajo (`feature/backend` o `feature/agents` según flujo del equipo) con `git status --short`.
   - Verificar que `services/api/.venv/` esté excluido por `.gitignore` y nunca aparezca para `git add`.
2. **Verificar Python 3.12 y entorno virtual:**
   - Comprobar `py --list-paths`.
   - Instalar dependencias en editable dentro de `services/api/.venv`:
     ```cmd
     cd services\api
     .venv\Scripts\python.exe -m pip install -e ".[dev]"
     ```
3. **Ejecutar pruebas base y compilación:**
   - `.venv\Scripts\python.exe -m pytest -q` (referencia publicada: `46 passed`).
   - `.venv\Scripts\python.exe -m compileall -q app`
4. **Smoke test manual en Swagger (`http://127.0.0.1:8000/docs`):**
   - Configurar `NODICA_DEMO_TOKEN` y `NODICA_ALLOW_EXTERNAL_LLM=false` en la misma terminal del servidor (evita HTTP 503 y llamadas externas accidentales).
   - Probar con datos sintéticos:
     - `GET /api/v1/health` → 200
     - `GET /api/v1/agents/status` → confirma `semantic_rag: false`, `enterprise_authentication: false`, `queue_enabled: false`
     - `POST /api/v1/training/ask` (reutilizando `session_id` para continuidad)
     - `POST /api/v1/reviews/scan` (`mode: static_only`, `executed_code: false`)
     - `POST /api/v1/training/delegate-review` (`human_review_required: true`)

---

## Fase 1 (P0-A) — Identidad, autorización y límites entre empresas (Punto 9.4–9.5)

**Rama sugerida:** `feature/backend-auth` (PR pequeño hacia `feature/backend`)  
**Archivos de entrada:** `services/api/app/auth/demo_guard.py`, `services/api/app/routes/agents.py`, `services/api/app/routes/training.py`, `services/api/app/training_core/memory.py`, `services/api/app/company_context/registry.py`, `services/api/app/tenants/`

1. **Autenticación OIDC/JWT:**
   - Implementar validación de firma, `issuer`, `audience` y expiración en servidor.
2. **Aislamiento por organización (`org_id`) y RBAC:**
   - Derivar `org_id` y roles exclusivamente del token validado (nunca del body de la petición).
   - Aplicar filtros de autorización en rutas, sesiones de memoria y fuentes de conocimiento.
3. **Separación del modo demo:**
   - Mantener el flujo de token de laboratorio separado para pruebas locales sin mezclarlo con el flujo empresarial.
4. **Pruebas de acceso cruzado:**
   - Verificar denegación (403/404) cuando un usuario de la empresa A intenta acceder a sesiones, documentos o delegaciones de la empresa B.

**Criterio de aceptación:** Tests de denegación en todos los recursos; ningún tenant puede seleccionar otro tenant por sí mismo.

---

## Fase 2 (P0-B) — Seguridad de agentes, prompts y datos

**Rama sugerida:** `feature/backend-security-guards`  
**Archivos de entrada:** `services/api/app/core/data_guard.py`, `services/api/app/agent_engine/contexts.py`, `services/api/app/training_core/context.py`, `services/api/app/providers/gateway.py`

1. **Prompts inmutables en servidor:**
   - Mantener `agent_engine/prompts/*.md` y `training_core/prompts/training.md` versionados en servidor, sin permitir redefinición desde el cliente.
2. **Validación estricta de contratos:**
   - Tratar documentos, snippets y salidas de modelos como datos no confiables; impedir que respuestas de LLM disparen ejecución de herramientas.
3. **Control de egreso y redacción:**
   - Filtrar credenciales y PII antes de llamar APIs externas; evitar registrar secretos o texto sensible íntegro en logs.
4. **Batería adversarial:**
   - Añadir pruebas de inyección de instrucciones desde snippets, documentos y reportes secundarios.

**Criterio de aceptación:** Batería adversarial reproducible y cero ejecución de operaciones no autorizadas.

---

## Fase 3 (P1-A) — Conectores DeepSeek / Qwen y resiliencia

**Rama sugerida:** `feature/backend-providers`  
**Archivos de entrada:** `services/api/app/providers/gateway.py`, `services/api/.env.example`

1. **Configuración aislada por rol:**
   - Mantener credenciales y presupuestos separados en servidor para `NODICA_PRIMARY_*`, `NODICA_SECURITY_*`, `NODICA_QUALITY_*` y `NODICA_TRAINING_*`.
2. **Resiliencia HTTP:**
   - Implementar timeouts, detección de HTTP `429`, reintentos acotados con backoff y registro de uso/costos sin exponer secretos.
3. **Degradación controlada:**
   - Si un auditor falla, devolver estado degradado y evidencia faltante; no inventar hallazgos ni prestar la clave/presupuesto del rol principal.
4. **Pruebas con mocks:**
   - Cubrir timeout, `429`, respuestas malformadas y proveedor ausente sin consumir APIs reales.

**Criterio de aceptación:** Límites monetarios y de tokens verificables; pruebas de resiliencia pasando con mocks.

---

## Fase 4 (P1-B) — RAG empresarial seguro

**Rama sugerida:** `feature/backend-rag`  
**Archivos de entrada:** `services/api/app/company_context/`, `services/api/app/retrieval/`, `services/api/app/training_core/`

1. **Ingesta validada y versionada:**
   - Validar tipo, tamaño, metadatos y versión de documentos sin ejecutar contenido.
2. **Filtrado previo por ACL:**
   - Indexar por `org_id` y permisos; filtrar **antes** de recuperar o enviar pasajes al modelo.
3. **Trazabilidad y citas:**
   - Adjuntar citas con versión y fuente en las respuestas; abstenerse cuando no exista evidencia autorizada.
4. **Pruebas multiempresa:**
   - Verificar con corpus sintético que un empleado no encuentra material de otras organizaciones.

**Criterio de aceptación:** Consultas cruzadas no devuelven contenido prohibido; citas resolubles y versiones correctas.

---

## Fase 5 (P2) — Mensajería e infraestructura (cuando haga falta)

**Rama sugerida:** `feature/backend-worker`  
**Archivos de entrada:** `services/api/app/messaging/contracts.py`, `services/api/app/messaging/rabbitmq.py`, `services/worker/`, `infra/rabbitmq/`, `infra/gateway/`

1. **Worker consumidor:**
   - Implementar consumo para tareas largas (ingesta documental y auditorías extensas; no para chat síncrono).
2. **Fiabilidad e idempotencia:**
   - Añadir acknowledgements, DLQ, retries controlados e idempotencia por `job_id`, enviando solo referencias/IDs en la cola (nunca prompts, claves ni código).
3. **Endurecimiento de gateway:**
   - Configurar TLS, autenticación perimetral, rate limits y trazas redactadas.

**Criterio de aceptación:** Un mensaje redeliver no duplica efectos; caída/reinicio no pierde trabajos confirmados; servicios internos no expuestos a internet.
