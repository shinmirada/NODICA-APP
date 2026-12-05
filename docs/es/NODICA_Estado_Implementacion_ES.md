> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

> **Actualización:** este estado histórico (v1.3) fue superado por la integración local de diciembre. Para el estado validado, consultar [INTEGRACION_FASE05_RESULTADOS.md](INTEGRACION_FASE05_RESULTADOS.md). No implica despliegue en GitHub.

# NÓDICA | Estado de implementación y contratos — revisión 1.3

**Fecha de corte: 23 de noviembre de 2026.** Material para colaboradores y terceros. Este documento distingue hechos comprobados, código entregado como paquete y funcionalidades planificadas. No afirma que todos los componentes estén fusionados en `main`.

## 1. Estado por rama y por entrega

| Área | Ubicación | Estado verificable | Limitación |
|---|---|---|---|
| Base monorepo | `main` (esqueleto inicial) | Estructura, documentos ES/EN, API `/health` y base React | No contiene aún la implementación final integrada |
| Frontend ampliado | `feature/frontend`, commit `40875f6` | React 19 + TypeScript + Vite 6; compilación `tsc -b && vite build` informada como satisfactoria por el equipo; navegación y escenarios de demostración locales | **No** hay autenticación, fetch hacia FastAPI, proveedores ni revisión de seguridad real |
| Backend fase 04 | ZIP de fase 04 para `feature/backend` | Código Python/FastAPI, roles de agente, pruebas locales, contratos y README | La entrega de un ZIP **no equivale** a que los archivos ya estén incorporados ni desplegados en el repositorio remoto |
| Integración de extremo a extremo | Trabajo futuro | Contratos definidos | Falta unión React↔FastAPI, protección de sesiones y pruebas E2E |

## 2. Dos cores y dos auditores: identidad y autoridad

![Agentes independientes y relaciones](media/nodica_agentes_fase04_es.png)

**Learning Core** es el agente pedagógico independiente. Tiene su prompt `training_core/prompts/training.md`, currículo `training_core/curriculum.json`, fuentes aprobadas de ejemplo, modelo `training` configurable y memoria de sesión propia. Utiliza una recuperación *lexical* de la muestra: **todavía no implementa RAG vectorial**, documentos empresariales reales ni aprendizaje de pesos. Su memoria demo es volátil y acotada (3 turnos previos; caducidad de 30 minutos y máximo global 50 sesiones).

**Code Core** coordina únicamente la revisión técnica. Verifica el foco solicitado (`security`, `quality`, `full`), invoca selectivamente auditores permitidos y sintetiza sus reportes con evidencia estática. No copia la conversación completa a los especialistas, no ejecuta código y no declara que un modelo prueba la ausencia de vulnerabilidades.

**Auditores `security` y `quality`** poseen prompts distintos (`agent_engine/prompts/security.md`, `quality.md`) y una invocación nueva por tarea. Solo reciben objetivo autorizado, política sintética aprobada y fragmentos acotados con líneas. Sus reportes son hipótesis y se contrastan con las líneas que realmente recibieron; la decisión de aceptación requiere supervisión humana.

**Handoff guiado:** el cliente solicita explícitamente `POST /api/v1/training/delegate-review` con un contrato tipado. Learning Core entrega una petición limitada a Code Core y obtiene un resumen tipado; no transfiere historial, prompts internos ni identidades de proveedor. La delegación no es accionable por instrucciones inyectadas dentro de una fuente recuperada.

## 3. Contratos HTTP disponibles en el ZIP fase 04

| Ruta | Función | Alcance efectivo |
|---|---|---|
| `GET /api/v1/health` | Estado básico | Público |
| `GET /api/v1/agents/status` | Capacidades, rol/proveedor sin secretos | Protegido por token de demostración |
| `POST /api/v1/training/ask` | Conversación pedagógica y plan | Sesión efímera, fuentes ficticias |
| `POST /api/v1/training/delegate-review` | Solicitud explícita a Code Core | Resultado restringido |
| `POST /api/v1/reviews/scan` | Detección estática básica | Patrones limitados, no SAST completo |
| `POST /api/v1/reviews/council` | Orquestación del consejo de auditores | LLM externos solo por habilitación + consentimiento sintético |
| `POST /api/v1/assistant/ask` | Compatibilidad con asistente | Enrutado al núcleo de formación |

El token `X-Nodica-Demo-Token` **no es identidad empresarial**: el aislamiento entre compañías, RBAC/ABAC y los controles por documento permanecen pendientes. No usar cuentas, repositorios o manuales reales antes de completar esas barreras.

## 4. Proveedores, presupuesto y fallback

- Adaptadores previstos para APIs compatibles de **DeepSeek/Qwen**, configurados en el servidor y con URLs permitidas por lista blanca. No se admiten URL, prompts ni herramientas enviados por el navegador.
- Un modelo por rol (`training`, `primary`, `security`, `quality`), con configuración independiente; el Core principal no debe gastar todo su presupuesto en las llamadas de auditores.
- Los límites del ejemplo fijan hasta **2.000 tokens de salida para training**, **1.000 para primary** y **500 para cada auditor**. No son cotas del contexto total ni cuotas garantizadas por el proveedor.
- Sin credenciales, consentimiento o proveedor disponible, el backend degrada a demostración lexical/estática y devuelve estado explícito. **No presenta análisis ficticio como auditoría confirmada**.
- Quedan pendientes cuotas por usuario/empresa, circuit breakers reales, reconciliación de costos, mecanismos de conmutación con consentimiento y políticas para impedir salida de datos sensibles.

## 5. Mensajería, gateway y despliegue

**Decisión del MVP: monolito modular FastAPI**, no microservicios distribuidos desde el primer día. La llamada Learning→Code y la coordinación de auditores son internas y tipadas. Un gateway productivo deberá aportar TLS, identidad, autorización, límites, logging seguro y políticas de egreso. **RabbitMQ no se interpone en cada conversación**: está reservado para ingesta documental y revisiones de repositorios de larga duración. El paquete fase 04 trae `infra/rabbitmq/compose.rabbitmq.dev.yml`, contratos y publisher opcional, pero no un consumidor productivo, DLQ ni reintentos seguros completos.

## 6. Seguridad contra inyección y control de capacidades

1. **Separación por confianza:** prompts/instrucciones aprobadas viven en el servidor. Código, documentos, reportes LLM y mensajes de usuario son datos sin autoridad.
2. **Sin ejecutar herramientas de alto riesgo:** modelos no pueden hacer commits, ejecutar código externo, enviar correos ni alterar permisos por contenido recibido.
3. **Validación fuera del modelo:** esquemas Pydantic, recorte de contexto, política de rutas/fragmentos, verificación del archivo/línea citados y requerimiento de revisión humana.
4. **Proteger egreso:** llamadas HTTP externas apagadas por defecto; filtrado heurístico de secretos no sustituye DLP ni aprobación contractual.
5. **Autenticación demo insuficiente:** requieren OIDC/JWT, ámbito real por `tenant_id`, ACL de documento/código, auditoría de operaciones y pruebas de negación cruzada.
6. **Ningún prompt garantiza invulnerabilidad:** hacer pruebas adversariales sobre documentos, repositorios, caracteres de control, contenido codificado, reintentos y fuga de datos.

## 7. Repartición y prioridades

**Equipo motor/aplicación:** Core técnico, Learning Core, memoria didáctica y currículo; pruebas de delegación y adaptación progresiva de rutas a la UI.

**Equipo integraciones/seguridad:** OIDC, ACL por empresa y recurso, DLP/egreso, política de proveedores y límites/fallback, indexación RAG con permisos, SAST confiable, gateway, consumidor RabbitMQ con idempotencia/DLQ, telemetría redactada.

**Puerta para datos reales:** no habilitar hasta demostrar aislamiento entre organizaciones, revocación, borrado, pruebas de inyección, configuración de proveedor y control de secretos.

## 8. Integración por contratos (sin fusión automática)

El frontend está en `feature/frontend`; el backend se integra en `feature/backend`. La ausencia de llamadas `fetch` en el frontend entregado confirma que hoy ambos flujos están desacoplados. Se recomienda un PR de integración posterior con servicios TypeScript tipados, manejo de `loading/error/empty`, autenticación real, streaming opcional, trazas e indicadores de fuente. **No combinar las carpetas manualmente entre ramas ni hacer merge para ocultar conflictos.**

**Referencias internas:** `docs/es/FASE_04_CORE_CAPACITACION_Y_MICROSERVICIOS.md`, `docs/es/CONTRATO_DELEGACION_CONTEXTOS.md`, `services/api/README.md`, `apps/web/README.md`, `packages/contracts/`.
