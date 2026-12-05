> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

> **Registro histórico de fase 03.** La arquitectura vigente está en `README_FASE04.md` y en `docs/es/FASE_04_CORE_CAPACITACION_Y_MICROSERVICIOS.md`. El mentor ahora es el Learning Core independiente; la versión 03 se conserva como referencia de evolución.

# NÓDICA — Fase 03 · Fundamentos del backend multiagente

**Versión:** p3.2 · **Estado:** implementación local de demostración, sin integraciones empresariales reales.

## Objetivo y límites

La aplicación orquesta un agente principal y dos agentes auditores especializados. Se utilizan modelos de terceros aprobados mediante conectores configurables; no se entrena desde cero un LLM. El **contexto** no es un prompt arbitrario que el usuario pueda sobrescribir: las instrucciones de agente están versionadas en `services/api/app/agent_engine/prompts/`, y las reglas de una empresa ficticia se cargan desde `services/api/app/company_context/demo.json` en el servidor.

## Flujo real implementado

```mermaid
flowchart TD
  A[Solicitud sintetica / token demo] --> B[Core valida solicitud y foco]
  B --> C[Escaner estatico local]
  C --> D{Permiso explicito, sin posibles secretos y Core configurado?}
  D -- No --> E[Respuesta local claramente etiquetada]
  D -- Si --> F{Core selecciona auditor segun focus}
  F -- security / full --> G[Contexto PRIVADO auditor seguridad]
  F -- quality / full --> H[Contexto PRIVADO auditor calidad]
  G --> I[Informe JSON y cotejo de lineas delegadas]
  H --> I
  I --> J[Core recibe solo informes acotados]
  J --> K[Contexto PRIVADO del principal / presupuesto reservado]
  K --> L[Resumen y revision humana obligatoria]
```

Cada llamada usa un `context_id` nuevo (efímero). El contexto de cada auditor incluye su **prompt de sistema propio**, reglas compartidas de origen servidor y **solo la tarea y líneas que NÓDICA Core le delega**. No hereda el chat del principal ni el del otro auditor. `focus=security` no convoca calidad; `focus=quality` no convoca seguridad; `focus=full` convoca ambos. Las llamadas de un usuario tampoco conservan ni comparten historial entre sí: no existe memoria persistente todavía.

El árbitro **no recibe todo el código bruto**: recibe hallazgos deterministas y resúmenes acotados; con ello se limita el consumo de contexto del modelo principal. Cada modelo tiene un presupuesto de tokens de salida y un timeout propio. Si falla un auditor, su resultado se etiqueta como error sin simular evidencia.

## Protección instalada y límites conocidos

- No se acepta `system_prompt`, `tenant_id`, selección de proveedores ni herramientas desde peticiones; los campos extra reciben HTTP 422.
- Archivo y contenido entrantes siempre se tratan como **datos no confiables**. Las reglas vienen del backend; los documentos empresariales futuros deberán pasar ACL y versionado antes de llegar al prompt.
- No hay herramientas de ejecución, escritura, deploy ni push. El análisis estático inicial usa AST de Python para sintaxis y reglas de patrones; puede fallar o reportar falsos positivos.
- Los endpoints de trabajo exigen token de demo; no reemplaza autenticación empresarial.
- Antes de una llamada externa, un filtro local de patrones de posibles credenciales **bloquea el egreso** si detecta un secreto aparente. Es una barrera heurística, no un detector fiable de secretos ni de datos personales. No se permite enviar código real.
- Sin API keys ni consentimiento explícito **no hay llamadas a LLM**. El modo local permite probar sin gastar cuota.
- El código y las conversaciones **no se almacenan** en este módulo. Tampoco existe RAG semántico, memoria persistente, registro corporativo o auditoría forense.
- El proveedor de IA nunca debe recibir código privado antes de acordar términos y mecanismos de consentimiento y aislamiento.
- Las instrucciones de un LLM no evitan por sí solas la *prompt injection*; la mitigación principal es minimizar capacidades, aislar datos y validar resultados externamente.

## Contratos implementados

| Endpoint | Propósito | Tipo |
|---|---|---|
| `GET /api/v1/health` | Salud pública | Operativo |
| `GET /api/v1/agents/status` | Roles y conectores, sin claves | Demo protegida |
| `POST /api/v1/assistant/ask` | Recuperación lexical citada; mentor LLM opcional | Demo protegida |
| `POST /api/v1/reviews/scan` | Reglas estáticas sobre fragmentos | Demo protegida |
| `POST /api/v1/reviews/council` | Auditores selectivos y árbitro, modo opt-in | Demo protegida |

## Independencia de contexto: invariantes verificadas

1. Ningún agente recibe un historial conversacional completo de otro agente. Se crean mensajes `system`/`user` nuevos y privados para cada invocación.
2. Solo NÓDICA Core delega: el cuerpo de la petición únicamente puede escoger el foco validado (`full`, `security`, `quality`), no agentes, prompts, modelos ni herramientas.
3. Una evidencia del auditor debe citar una línea **incluida en el fragmento delegado** y coincidir con el contenido original; incluso así es hipótesis, no vulnerabilidad confirmada.
4. Los auditores nunca pueden acceder a secretos del servidor ni tener herramientas de ejecución. La salida está acotada y se valida antes de entregarse a Core.
5. El identificador `context_id` únicamente permite distinguir invocaciones. No es una llave de acceso ni una sesión conversacional persistida.

## Reparto técnico para dos integrantes

**Integrante A — NÓDICA Core y dominio:** reglas y prompts por rol, esquemas de solicitud y respuesta, recorrido de revisión, evidencia reproducible, interfaz OpenAPI, pruebas de regresión y adecuación a la aplicación React.

**Integrante B — Seguridad e integraciones:** autenticación real y separación entre empresas, conectores oficiales y rotación de claves, medición de cuotas/costos, reintentos por política, fallback entre proveedores aprobados, sanitización de secretos, suites de inyección adversarial, SAST (Semgrep), sandbox y trazabilidad.

Estas responsabilidades son **etapas de trabajo**, no características terminadas. Las integraciones y controles pendientes no deberían describirse como existentes en el envío al hackathon.

## Secuencia de integración recomendada

1. Arrancar API y aprobar todas las pruebas locales (`pytest`).
2. Probar Swagger con datos ficticios y el token de demo.
3. Construir adaptador de `apps/web` al OpenAPI sin exponer keys en Vite.
4. Evaluar una API real con datos **puramente sintéticos**, cuotas y latencia registradas; no habilitar datos corporativos reales.
5. Integrar autenticación y `tenant_id` inferido del token autenticado (no desde el cuerpo HTTP), autorización documental y RAG con citas, antes de presentar casos multiempresa.
6. Someter a revisión de seguridad y pruebas de prompt injection antes de cualquier despliegue.

**Contrato detallado:** [`CONTRATO_DELEGACION_CONTEXTOS.md`](CONTRATO_DELEGACION_CONTEXTOS.md).

**Documentación complementaria:** `services/api/README.md`, contratos en `packages/contracts/`, manuales originales `docs/es/NODICA_Arquitectura_Tecnica_ES.md` y `docs/en/NODICA_Technical_Architecture_EN.md`.
