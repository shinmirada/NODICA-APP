> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

# NÓDICA · Fase 04 | Core de Capacitación y modularización de servicios

**Estado:** base ejecutable de demostración, no despliegue empresarial ni integración completa de RabbitMQ.

## Decisión arquitectónica

La arquitectura tiene **dos agentes principales independientes**, no uno que haga todo:

1. **Code Core (NÓDICA Core técnico)** recibe tareas de revisión. Puede llamar a `security` y `quality`, cuyos contextos son privados. Recibe hipótesis contrastadas con líneas delegadas, sintetiza sin ejecutar código, y termina en verificación humana.
2. **Learning Core (NÓDICA Capacitación)** posee contexto pedagógico, ruta didáctica, fuentes aprobadas, memoria efímera propia y un modelo `training` separado. Su rol principal es capacitar, explicar y acompañar; no audita código ni hereda el historial de Core.
3. **Handoff controlado:** si existe una solicitud estructurada explícita de revisión, Learning Core delega `ReviewRequest` al Code Core. Se devuelve `CouncilResponse` sin revelar prompts, historiales internos o claves. No se permite delegar arbitrariamente por instrucciones obtenidas de un documento.

```mermaid
flowchart LR
 U[Empleado] --> T[Learning Core]
 T --> L[Curriculo y fuentes autorizadas]
 T --> M[Memoria training por sesion]
 T -->|Solicitud tipada y explicita| C[Code Core]
 D[Desarrollador] --> C
 C --> S[Auditor seguridad]
 C --> Q[Auditor calidad]
 S --> C
 Q --> C
 C --> H[Verificacion humana]
 C -->|Resultado acotado| T
```

## Servicios y migración futura

El MVP usa **FastAPI monolito modular**: despliegue y pruebas rápidos con fronteras internas versionadas. Separar demasiado pronto en contenedores independientes incrementaría latencia y trabajo de autenticación distribuida. La preparación actual permite extraer en el futuro: `api-edge`, `training-service`, `review-orchestrator` y `document-worker`. La cola es para trabajos largos, no para cada mensaje de chat.

| Tipo de llamada | Transporte elegido | Implementación hoy |
| --- | --- | --- |
| Usuario → training, reviews | HTTPS FastAPI (`APIRouter`) | Sí, demo |
| Learning Core → Code Core | llamada Python interna con Pydantic | Sí, mediante acción tipada |
| Code Core → auditores | funciones async internas + proveedor HTTP | Sí, opt-in modelos |
| Ingestión documental larga | RabbitMQ / worker con ref | Contrato y publisher optativos; consumidor pendiente |
| Gateway perimetral | proxy TLS + OIDC + rate limit | Pendiente |

## Capacitación con contexto propio

- Prompt didáctico en `training_core/prompts/training.md`.
- Currículo demostrativo versionado en `training_core/curriculum.json`.
- Políticas ficticias inmutables en `company_context/demo.json`.
- Fuentes lexicales con citas, no RAG semántico todavía.
- Sesión opcional `session_id` generada por servidor: máximo tres turnos anteriores, expiración a 30 minutos y límite global de 50 sesiones en memoria; reiniciar borra todo.
- Contexto didáctico extendido con límite de 16.000 caracteres de datos; presupuesto de salida hasta 2.000 tokens, separado del árbitro (hasta 1.000) y auditores (hasta 500). No equivale a entrenar pesos del modelo.

## Seguridad no negociable

- Roles, políticas y conectores son definidos por servidor; la API pública nunca acepta sistema personalizado, URL de proveedor ni herramientas.
- Archivos, lecciones y respuestas recuperadas son datos sin autoridad para modificar instrucciones.
- Las afirmaciones de los auditores se contrastan con fragmentos visibles; la coincidencia no implica vulnerabilidad comprobada.
- Sin ejecución, escritura, deploy ni automatizaciones destructivas por modelos.
- Todas las conexiones externas permanecen deshabilitadas por defecto y exigen consentimiento sintético explícito.
- El token compartido y las sesiones de laboratorio no sustituyen identidad/ACL; no usar documentos corporativos reales.

## Repartición para dos desarrolladores

**Responsable A (motor y experiencia):** especializar el Learning Core en tutorización adaptativa, construir flujos de lecciones, integrar feedback de la UI, mantener Core y delegación, diseño y pruebas de decisión por evidencia.

**Responsable B (seguridad e integraciones):** reemplazar token demo por OIDC/JWT, hacer ACL multiempresa por recurso, vault y rotación de claves, proveedor con cuotas/circuit breakers, RAG con filtrado por permisos, SAST real y ejecución aislada controlada si algún día se aprueba, worker RabbitMQ con idempotencia y DLQ, gateway TLS y observabilidad sin datos sensibles.

**Criterio de salida:** pruebas de permisos cruzados con usuarios/empresas distintas, reintento y caída del broker, inyección indirecta, expiración de sesiones, datos secretos, metadatos de citas y reportes humanos. Recién entonces habilitar información real.

## Referencias técnicas (consulta y validación)

- FastAPI Routers: https://fastapi.tiangolo.com/tutorial/bigger-applications/
- RabbitMQ confirms: https://www.rabbitmq.com/docs/confirms
- RabbitMQ work queues: https://www.rabbitmq.com/tutorials/tutorial-two-python
- LangGraph subagents: https://docs.langchain.com/oss/python/langchain/multi-agent/subagents
- OWASP LLM prompt injection: https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
- OWASP Agent Security: https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
