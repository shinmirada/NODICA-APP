> **Alcance (diciembre de 2026):** contrato de diseño para separar contextos de agentes. Leer junto al [estado actual del MVP](ESTADO_ACTUAL_MVP.md); no equivale a auditoría o garantía de seguridad empresarial.

> **Registro histórico de fase 03.** La arquitectura vigente está en `README_FASE04.md` y en `docs/es/FASE_04_CORE_CAPACITACION_Y_MICROSERVICIOS.md`. El mentor ahora es el Learning Core independiente; la versión 03 se conserva como referencia de evolución.

# NÓDICA — Contrato de delegación y aislamiento de contextos

**Versión:** p3.2 · **Alcance:** backend de demostración con datos sintéticos.

## Decisión de arquitectura

NÓDICA Core es el único orquestador. Decide qué agente especializado necesita invocar según el foco validado de la revisión. **No comparte su propia conversación** ni un prompt principal editable. Cada especialista inicia una invocación con contexto independiente: instrucciones de rol propias, reglas corporativas aprobadas por el servidor, objetivo explícito y únicamente los fragmentos que Core le asigna.

| Foco validado | Auditor seguridad | Auditor calidad | Core final |
| --- | --- | --- | --- |
| `security` | Se convoca | No se convoca | Sintetiza evidencia y vacíos |
| `quality` | No se convoca | Se convoca | Sintetiza evidencia y vacíos |
| `full` | Se convoca | Se convoca | Confronta hipótesis y evidencia |

El cliente nunca decide arbitrariamente IDs de agente, modelo, URL, herramientas o mensajes `system`. Tampoco existe una API para llamar directamente a un auditor con una política inventada. Cada request inicia contextos nuevos; no persisten conversaciones entre solicitudes.

## Frontera de información

1. **Cliente → Core:** archivos sintéticos con rutas relativas seguras; `focus` enum; dos flags de autorización de egreso. No se permite personalizar prompts.
2. **Core → auditor:** tarea específica + líneas numeradas y acotadas. El `system` del auditor es propio y se carga del servidor. Los auditores no reciben el historial de Core o de otro agente.
3. **Auditor → Core:** hallazgos de forma JSON estricta, cotejados contra **líneas realmente delegadas**. Las afirmaciones sin coincidencia se descartan. La coincidencia no prueba una vulnerabilidad.
4. **Core → usuario:** síntesis limitada y reportes etiquetados, **siempre** con decisión `human_review_required`.

```mermaid
sequenceDiagram
    participant U as Usuario de prueba
    participant C as NÓDICA Core
    participant S as Auditor seguridad
    participant Q as Auditor calidad
    U->>C: POST /reviews/council (focus, codigo sintetico)
    C->>C: Validar entrada / escaner estatico / control de egreso
    opt focus security o full
        C->>S: Tarea acotada + contexto privado S
        S-->>C: JSON de hipotesis con evidencia
    end
    opt focus quality o full
        C->>Q: Tarea acotada + contexto privado Q
        Q-->>C: JSON de hipotesis con evidencia
    end
    C->>C: Comprobar referencias y preparar contexto privado de Core
    C-->>U: Informe y revision humana
```

## Presupuestos independientes

- `NODICA_PRIMARY_MAX_OUTPUT_TOKENS`: hasta 1.000 tokens de salida (800 por defecto).
- `NODICA_SECURITY_MAX_OUTPUT_TOKENS` y `NODICA_QUALITY_MAX_OUTPUT_TOKENS`: hasta 500 cada uno (350 por defecto).
- La delegación envía hasta aproximadamente 4.400 caracteres de extractos numerados a cada auditor; la síntesis compacta del principal limita el JSON a aproximadamente 6.100 caracteres. Estas cuotas son **límites de diseño**, no garantía monetaria o de tokens exactos de entrada.
- `context_id` se renueva para cada invocación; sirve para distinguirlas, pero no es una conversación persistente ni un identificador que dé acceso a datos.

## Seguridad, límites y tareas siguientes

**Hoy:** llamadas externas deshabilitadas por defecto; autorización explícita, comprobación heurística de posibles secretos, rutas de archivo y esquema validados, prompts de sistema en servidor, llamadas sin herramientas, respuestas de auditor limitadas y sin ejecución de código, fallback estático transparente. Las 34 pruebas cubren algunos escenarios de aislamiento, foco y egress.

**Pendiente:** autenticación real y tenant ACL, memoria persistente por `(tenant, usuario, conversación, agente)` con acceso verificado, filtros de búsqueda documental por permisos, clasificador de datos confidenciales, cifrado de repositorios, cuotas monetarias y observabilidad sin secretos, pruebas de proveedores reales y red team de inyección. Nunca se debe afirmar que un prompt hace imposible una inyección ni que el filtro detecta todo secreto.

**Reparto de trabajo:** Core, delegación y contratos quedan bajo el integrante de backend principal; el integrante de seguridad/conectores es responsable del endurecimiento de proveedores, autenticación, memorias autorizadas y controles de datos antes del acceso a información real.
