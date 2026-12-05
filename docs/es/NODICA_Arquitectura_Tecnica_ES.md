> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

> **CORTE HISTÓRICO (v1.3, 23 de noviembre de 2026):** frontend ampliado publicado en su rama, backend fase 04 entregado como paquete de demostración, integración full-stack y seguridad empresarial aún pendientes. Véase la adenda al final y [estado de implementación](NODICA_Estado_Implementacion_ES.md). Las secciones que describen el producto final son objetivos, no servicios desplegados.

**DOCUMENTO 01 / PRODUCTO Y ARQUITECTURA**

**Análisis técnico y viabilidad**

Plataforma multiagente empresarial para incorporación, asistencia contextual y revisión de software.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>IDEA CENTRAL</strong></p>
<p>Una plataforma que conoce el contexto autorizado de cada empresa, acompaña a cada colaborador y transforma revisiones técnicas en decisiones verificables; no un chatbot genérico.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

**IDENTIDAD DE TRABAJO** NÓDICA · Enterprise Intelligence Platform

ALCANCE Especificación de producto · Arquitectura propuesta · Fase pre-MVP

VERSIÓN 1.3 · Edición técnica para colaboradores y terceros

**ENFOQUE** Plataforma multiempresa · privacidad · capacitación · ingeniería

Documento de concepción y especificación. Los componentes descritos son objetivos de diseño y no funciones implementadas, salvo que se indique expresamente.

# Resumen ejecutivo

NÓDICA es el nombre provisional de una plataforma SaaS multiempresa que conecta incorporación guiada, mentor contextual por colaborador y revisión estructural/de seguridad del código. Su tecnología diferencial es un sistema de agentes construido por el equipo en Python, apoyado en LLM existentes (API o pesos abiertos), reglas verificables, RAG y aprobación humana; no pretende ser un modelo fundacional creado desde cero.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>DECISIÓN DE ARQUITECTURA<br />
El producto es el agente empresarial y su motor de orquestación, construido por el equipo en Python sobre modelos ya existentes. El entrenamiento/fine-tuning de un modelo es opcional y experimental; no condiciona el MVP ni se presentará como terminado si no lo está.</strong></p>
<p>Para la fecha de entrega, el motor propio será la orquestación, la memoria controlada por usuario, la recuperación de conocimiento, la evaluación y la trazabilidad. Los modelos fundacionales se consumirán como proveedores intercambiables o, opcionalmente, se ejecutarán localmente. Entrenar un LLM fundacional desde pesos aleatorios queda fuera del MVP.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 1. Alcance, destinatarios y estado del proyecto

| Elemento          | Criterio de diseño                                                                                                          |
|-------------------|-----------------------------------------------------------------------------------------------------------------------------|
| Estado            | Base inicial pre-MVP; las funciones de agentes, RAG y análisis de código se implementan por fases.                          |
| Primer entregable | Repositorio monorepo, interfaz React inicial, API FastAPI de salud, documentación bilingüe, CI y reglas para colaboradores. |
| MVP objetivo      | Incorporación guiada con fuentes autorizadas y revisión de código con evidencia, multiagentes y validación humana.          |
| Datos y licencias | Ejemplos sintéticos; aprobación previa para datos empresariales; licencias de modelos y dependencias verificadas.           |
| Comunicación      | Distinguir siempre la arquitectura planeada de las funciones integradas y probadas.                                         |

Este documento describe una arquitectura de referencia para un MVP de NÓDICA. Distingue claramente módulos previstos, entregables verificables y desarrollos futuros. La implementación debe respetar licencias, privacidad y permisos de cada proveedor y organización.

# 2. Problema, usuarios y propuesta de valor

En muchas organizaciones, el conocimiento operativo está disperso entre archivos, tickets, manuales y personas. Los nuevos integrantes dependen de explicaciones repetidas; los desarrolladores reciben retroalimentación fragmentada; y las revisiones manuales consumen tiempo sin garantizar detección completa de errores.

| **Actor**               | **Necesidad prioritaria**                          | **Valor entregado**                                                     |
|-------------------------|----------------------------------------------------|-------------------------------------------------------------------------|
| **Nuevo integrante**    | Saber qué hacer, cómo hacerlo y qué evitar.        | Ruta paso a paso, preguntas contextualizadas y recursos de la empresa.  |
| **Desarrollador**       | Contrastar patrones, estructura y riesgos.         | Revisión por categorías con pruebas, evidencia, prioridad y mitigación. |
| **Líder técnico**       | Unificar criterios y aprobar hallazgos.            | Políticas versionadas, reportes y trazabilidad de decisiones.           |
| **RR. HH. / formación** | Acelerar la incorporación sin repetir información. | Módulos, progreso, comprobación de aprendizaje y seguimiento.           |
| **Administrador**       | Controlar acceso y conocimiento por organización.  | Configuración multitenant, repositorios, documentos, cuotas y permisos. |

# 3. Alcance funcional del producto

## 3.1. Incorporación empresarial guiada

- Invitación por enlace de un solo uso y caducidad corta; vínculo a una empresa, rol y programa de incorporación.

- Ruta de módulos creada a partir de documentos aprobados por la empresa y organizada por prerrequisitos.

- Mentor conversacional con respuestas paso a paso, referencias a documentos fuente y controles de “no sé / escalar”.

- Evidencia de avance, evaluaciones breves y asignación de tareas; no decisiones laborales automatizadas.

## 3.2. Copiloto persistente por usuario

- Perfil de contexto: rol, equipo, módulos completados, proyecto autorizado e idioma.

- Memoria de trabajo configurable y minimizada: objetivos, preferencias operativas y decisiones aprobadas; expiración y borrado.

- Respuestas basadas en RAG, con citas al título, versión y fragmento de la política; nunca acceso libre a otras empresas.

- Herramientas limitadas por permisos: recuperar políticas, localizar un módulo, consultar una revisión y generar resúmenes.

## 3.3. Consejo de revisión técnica

- Subir repositorio ficticio/autorizado o ZIP con lista de formatos aceptados; omitir binarios, .env y carpetas grandes.

- Ejecutar reglas deterministas: Semgrep Community Edition, verificaciones de secretos, linter y pruebas disponibles.

- Desplegar dos jueces diferentes: seguridad y arquitectura/calidad; ambos deben devolver evidencia y posible impacto.

- Un árbitro compara afirmaciones con resultados estáticos y con el código, deduplica hallazgos y clasifica su certidumbre.

- Reporte con archivo, rango de líneas, severidad estimada, evidencia, falsos positivos posibles y corrección recomendada.

- Revisión humana obligatoria para etiquetar hallazgos como confirmados y para aplicar cambios; no hacer push automáticamente.

## 3.4. Consola de la organización

- Gestionar usuarios y roles, normas de seguridad y estilo, procesos, rutas de formación, documentos y versiones.

- Permitir conectores selectivos a repositorios y proveedores de IA, con consentimientos y ámbito mínimo de acceso.

- Ver historial de uso, costos por proveedor, métricas agregadas y eventos de auditoría sin exponer conversaciones personales innecesariamente.

# 4. Qué construiremos: un sistema propio de agentes basado en LLM existentes

| **Alternativa**                                          | **Viabilidad para MVP**                                                                                                | **Decisión**                                                                                              |
|----------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| Entrenamiento de LLM fundacional desde pesos aleatorios  | Fuera del alcance del MVP: corpus masivo, GPU y validación extensa. No necesario para construir el agente.             | No se plantea como entregable ni punto de partida.                                                        |
| Ajuste fino opcional (LoRA/QLoRA) de un modelo existente | Posible prueba acotada con dataset sintético/consentido, GPU disponible y comparación con línea base.                  | Experimentación paralela si existe tiempo; versión inicial puede quedar inconclusa y declararse como tal. |
| **RAG con fuentes corporativas, embeddings y permisos**  | Alta: diferenciación por contexto, auditoría y producto.                                                               | Parte nuclear del MVP.                                                                                    |
| Agentes de NÓDICA + orquestación multi-LLM               | Viable en Python mediante adaptadores y LangGraph opcional; modelos externos se integran como motores intercambiables. | Núcleo propio y demostrable en MVP.                                                                       |
| **Ejecución local de pesos abiertos**                    | Viable dependiendo del hardware/modelo.                                                                                | Opción de privacidad/fallback, no requisito de la demo.                                                   |

La innovación propuesta es el producto y su motor de decisiones: agentes especializados, reglas reproducibles, recuperación segura de contexto empresarial y revisión de hallazgos con evidencias. Los modelos fundacionales se consumen mediante API o se ejecutan localmente; NÓDICA no afirma haber entrenado sus pesos desde cero.

## 4.1. Definición exacta del producto y de su propiedad técnica

NÓDICA es un agente empresarial personalizable, no un “modelo de IA nuevo”. Cada compañía configura procesos, documentación, reglas de ingeniería y permisos. Cada usuario recibe un mentor con memoria delimitada a su rol. Un orquestador central dirige solicitudes a herramientas, documentos y modelos, valida salidas y conserva evidencias. El código de esa orquestación, los contratos y la UX son aportaciones originales del equipo.

## 4.2. Dos clases distintas de agentes de IA

- Agentes para CONSTRUIR el proyecto: OpenCode u otros asistentes de programación aceleran tareas de React, FastAPI, pruebas, refactorización, documentación y pipelines; son herramientas del equipo desarrollador, no la lógica de negocio que se vende.

- Agentes que FORMAN PARTE de NÓDICA: mentor de incorporación, recuperador de conocimiento, juez de seguridad, juez de arquitectura y árbitro. Son servicios escritos y coordinados por el equipo, consumen modelos externos y operan con restricciones y trazas.

El equipo mantiene control de arquitectura, versionado, revisiones de cambios, licencias, manejo de secretos, pruebas e integración final. No se deben presentar fragmentos generados por herramientas externas como un modelo fundacional entrenado por el equipo.

## 4.3. Aprendizaje y entrenamiento: tres escalones

- Etapa 1 — SIN entrenamiento de pesos (obligatoria para MVP): prompts estructurados por rol, RAG, políticas versionadas, memoria consentida y feedback humano que mejora configuración, datasets de evaluación y reglas.

- Etapa 2 — Ajuste experimental (optativa después de consolidar el MVP): dataset pequeño sintético, LoRA/QLoRA de un modelo abierto apto para la tarea, métricas frente a modelo base y registro del estado del experimento. No forma parte de las funciones iniciales obligatorias.

- Etapa 3 — Especialización y aprendizaje continuo (posterior): datos aprobados, evaluación de sesgos, versionado de datasets y modelos, pipelines de entrenamiento y despliegue gradual; jamás “aprendizaje autónomo” a partir de datos de empresas sin autorización.

Personalizar el conocimiento con RAG NO modifica los pesos del LLM; fine-tuning sí. El producto puede cumplir su promesa sin fine-tuning. Una prueba parcial se documentará como exploratoria y no se presentará como función desplegada.

# 5. Arquitectura tecnológica seleccionada

<img src="./media/architecture.png" style="width:6.45669in;height:3.49737in" alt="Figura 1. Componentes lógicos, límites de acceso y pipelines independientes." />

Figura 1. Componentes lógicos, límites de acceso y pipelines independientes.

| **Capa**              | **Tecnología propuesta**                                                                                            | **Razón**                                                                                                                 |
|-----------------------|---------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|
| **Web**               | React + TypeScript + Vite + Tailwind CSS                                                                            | Tipado, rapidez de desarrollo, sistema de diseño y componentes accesibles.                                                |
| **API**               | Python 3.12+ + FastAPI + Pydantic                                                                                   | Mismo lenguaje para orquestación, IA, validación y servicio REST; OpenAPI automático.                                     |
| **Persistencia**      | PostgreSQL + pgvector                                                                                               | Relaciones multiempresa, vectores y control transaccional en un solo motor.                                               |
| **Trabajo asíncrono** | Redis + RQ (MVP) / Celery (evolución)                                                                               | Desacopla análisis costosos del tiempo de respuesta web.                                                                  |
| **IA**                | Python: adaptador OpenAI-compatible (DeepSeek, Qwen/Model Studio, proveedor alternativo) + LangGraph opcional + RAG | Separar la lógica del agente de modelos y credenciales; enrutamiento según costo, latencia, capacidad y confidencialidad. |
| **Análisis**          | Semgrep CE + linters + pruebas aisladas                                                                             | Evidencia mecánica antes de interpretación generativa.                                                                    |
| **Entrega**           | Docker Compose; CI con GitHub Actions                                                                               | Arranque repetible, prueba y despliegue demostrable.                                                                      |

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>PYTHON + EXPRESS: ACLARACIÓN DE STACK</strong></p>
<p>Express pertenece al ecosistema Node.js; no es un framework Python. Se recomienda FastAPI como backend único, con React/TypeScript/Vite/Tailwind para web. Añadir Express como capa intermedia duplicaría responsabilidades sin valor para este MVP.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 6. Núcleo de IA: arquitectura, memoria y RAG

## 6.1. Ingesta de conocimiento controlada

**01** El administrador crea una organización y define roles, equipos y clasificación de información.

**02** Carga archivos empresariales de demostración o autorizados (PDF, Markdown, DOCX, TXT); se prohíben secretos y datos de terceros sin permiso.

**03** El pipeline extrae texto, verifica tipo y tamaño, segmenta por secciones y almacena metadata de versión, autor y ámbito.

**04** Calcula embeddings y guarda fragmentos con organization_id, document_id, version y audience/ACL.

**05** Un usuario consulta; la API valida organización y permisos antes de recuperar fragmentos.

**06** La respuesta incluye citas o reconoce falta de evidencia; las acciones sensibles requieren confirmación.

## 6.2. Esquema de memoria

Memoria temporal: contexto de la sesión. Memoria persistente: preferencias operativas y hechos laborales explícitamente confirmados. Conocimiento corporativo: repositorio RAG versionado. Estos tres espacios deben permanecer separados; la conversación de un usuario no se convierte automáticamente en política empresarial.

## 6.3. Enrutamiento de modelos y política de datos

| **Tarea**                     | **Estrategia**                             | **Control**                                                              |
|-------------------------------|--------------------------------------------|--------------------------------------------------------------------------|
| **Respuesta sobre políticas** | Modelo de instrucciones + contexto RAG     | Citas y abstención; prohibido responder desde documentos no autorizados. |
| **Plan de capacitación**      | Modelo generador + validador de requisitos | Solo a partir de procesos oficiales aprobados.                           |
| **Juez de arquitectura**      | Modelo de código A                         | Salida JSON y fragmentos comprobables.                                   |
| **Juez de seguridad**         | Modelo de código B / proveedor distinto    | Prompt aislado y fuentes de evidencia.                                   |
| **Árbitro**                   | Modelo con temperatura baja + reglas duras | Marca “requiere verificación” si falta soporte.                          |
| **Fallback**                  | Proveedor de reserva o modelo local        | Gestión de timeout, cuota y política de datos.                           |

OpenRouter documenta modelos a tarifa cero y un router gratuito, pero las cuotas, condiciones de retención y uso de datos cambian. Para código o documentos confidenciales, bloquear el envío a proveedores externos hasta revisar sus condiciones y obtener autorización de la organización. Una opción gratuita no implica privacidad empresarial.

## 6.4. Estrategia concreta de APIs de modelos asiáticos

Proveedor inicial A: DeepSeek API (interfaces compatibles con clientes OpenAI, sujeto a capacidades y condiciones del modelo escogido). Proveedor inicial B: Qwen mediante Alibaba Cloud Model Studio, también con interfaz OpenAI-compatible. OpenRouter u otro agregador puede ser respaldo si su política de privacidad y sus cuotas lo permiten. Un modelo local de pesos abiertos constituye una vía futura para entornos sensibles.

- Cada modelo se configura en el backend mediante AI_PROVIDER, AI_MODEL, AI_BASE_URL y clave almacenada exclusivamente en servidor. Usar un cliente Python intercambiable (mismo contrato: messages, response, usage, latency, trace_id).

- No asumir que “API china” significa gratuita, privada o ilimitada: las promociones, cuotas y precios son variables. Validar tratamiento de datos, región del servicio, licencia, residencia y retención antes de enviar documentos reales.

- Para el MVP: usar documentos y repositorios sintéticos; hacer enrutamiento por tarea y no enviar el mismo contenido a varios terceros sin una política explícita. Timeout, cuota por organización, reintentos acotados y proveedor de reserva.

## 6.5. Núcleo de agentes en Python (arquitectura implementable)

La API FastAPI recibe una tarea y valida tenant_id, usuario y permisos. Un servicio agent_engine/ invoca al orquestador (flujo Python simple o LangGraph para persistencia e intervención humana). Un policy_engine aplica reglas no generativas; retrieval/ trae fuentes de PostgreSQL + pgvector; providers/ abstrae DeepSeek, Qwen y opciones adicionales. El response_validator comprueba citas y JSON tipado con Pydantic; audit/ guarda la ejecución sin secretos.

El árbitro no será “un LLM superior infalible”: su fallo se reduce contrastando con resultados de Semgrep, ubicación real en código y reglas de consistencia. Coincidencia entre dos LLM tampoco constituye una prueba. Toda conclusión mostrará categoría, evidencia y estado confirmado/no verificado.

## 6.6. Estructura sugerida del repositorio

apps/web/ (React + TypeScript + Vite + Tailwind); services/api/app/{routes,auth,tenants,agent_engine,providers,retrieval,learning,reviews,schemas}; services/worker/ (colas y análisis); packages/contracts/ (OpenAPI y esquemas); infra/ (Docker Compose, migraciones); tests/{api,rag,reviews,security}; docs/ (arquitectura, UX, evaluación, guía de demo).

# 7. Consejo de revisión de código: protocolo comprobable

<img src="./media/review_flow.png" style="width:6.45669in;height:1.5783in" alt="Figura 2. El árbitro contrasta hallazgos; los jueces no sustituyen reglas ni a la persona responsable." />

Figura 2. El árbitro contrasta hallazgos; los jueces no sustituyen reglas ni a la persona responsable.

## 7.1. Contrato de salida de agentes

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th>{<br />
"category": "security | architecture | maintainability",<br />
"file": "api/routes/auth.py", "line_start": 42, "line_end": 42,<br />
"claim": "Comparación directa de credenciales",<br />
"evidence": ["fragmento fuente", "regla SAST opcional"],<br />
"severity": "high", "confidence": "medium",<br />
"verification": "human_required",<br />
"mitigation": "Usar un verificador de hash seguro"<br />
}</th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Severidad (impacto potencial) y confianza (calidad de evidencia) son dimensiones separadas. Un hallazgo sin ubicación ni soporte no se publica como vulnerabilidad confirmada. CVE y CWE solo se citan cuando están sustentados por reglas o contexto verificado.

## 7.2. Política de desacuerdo

- Si ambos jueces coinciden pero no existe evidencia, el hallazgo queda “hipótesis sin confirmar”.

- Si el analizador estático detecta un patrón conocido y el agente lo discute, se conserva la señal y se marca discrepancia.

- Si el árbitro detecta afirmación contradictoria, pide revisión humana y conserva las dos opiniones.

- Los resultados incluyen ID de ejecución, versiones de herramientas/modelos, fecha y hash del código, sin almacenar secretos.

## 7.3. Límites de ejecución

Por defecto, solo lectura: no ejecutar scripts del repositorio, no seguir enlaces externos, no instalar dependencias y no abrir conexiones salientes. Si la demo necesita pruebas reales, usar contenedor efímero, usuario no privilegiado, límites de CPU/RAM/tiempo y red desactivada. Ningún asistente puede aprobar un merge ni publicar secretos.

# 8. Modelo de datos y API inicial

| **Entidad**                   | **Campos clave**                                     | **Restricción**                                                          |
|-------------------------------|------------------------------------------------------|--------------------------------------------------------------------------|
| **organizations**             | id, name, slug, policy_version                       | Aislamiento por tenant; sin lectura cruzada.                             |
| **users / memberships**       | user_id, organization_id, role, team                 | Usuario puede pertenecer a una o más organizaciones con roles separados. |
| **documents / chunks**        | version, acl, source, hash, vector                   | Consulta solo a documentos autorizados.                                  |
| **learning_paths / steps**    | role, prerequisites, completion, evidence            | No se concede finalización por simple respuesta del LLM.                 |
| **conversations / memory**    | user, scope, expires_at, content                     | Retención y borrado configurables.                                       |
| **reviews / findings**        | repo_hash, file, lines, status, severity, confidence | Revisión humana y origen trazables.                                      |
| **model_runs / audit_events** | model, prompt_version, tokens, cost, action          | No guardar prompts con secretos en registros.                            |

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th>POST /api/v1/auth/invitations/accept<br />
GET /api/v1/me/workspace<br />
GET /api/v1/learning/paths/{id}<br />
POST /api/v1/assistant/messages<br />
POST /api/v1/documents/upload [ADMIN]<br />
POST /api/v1/reviews [ENGINEER]<br />
GET /api/v1/reviews/{id}/findings<br />
PATCH /api/v1/findings/{id} [LEAD/REVIEWER]<br />
GET /api/v1/audit/events [ADMIN]</th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 9. Seguridad, privacidad e IA responsable

| **Amenaza**                                   | **Mitigación inicial**                                                                                                                     |
|-----------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| **Inyección de prompts en documentos/código** | Tratar texto recuperado como datos no instrucciones; instrucciones de sistema fuera del contexto no confiable; herramientas por allowlist. |
| **Fuga interempresa**                         | Filtro tenant + ACL en SQL y vector search; test automatizado con 2 organizaciones; validación antes de acceder a recursos.                |
| **Exposición de credenciales**                | Sanitización antes de indexar o enviar a LLM, exclusión de .env, limitación de logs y variables en secret store.                           |
| **Ejecución maliciosa en ZIP/repo**           | Límites de archivo, protección contra zip-slip/zip bombs, análisis sin ejecutar código por defecto.                                        |
| **Errores/hallucinations**                    | Citas, scores calibrados, prueba estática, revisión humana y estado “no verificado”.                                                       |
| **Sesgo en formación**                        | Rutas aprobadas por equipo; no generar evaluación de desempeño laboral automática.                                                         |
| **Costos y abuso**                            | Rate limiting, cuotas, timeout, presupuestos por tenant, cache segura, circuit breakers.                                                   |
| **Privacidad de terceros**                    | Demo con empresa y repositorios ficticios. Política de datos y permisos antes de cualquier uso real.                                       |

Aplicar mínimo privilegio, auditoría de accesos, autenticación moderna (OIDC o sesiones seguras), cifrado en tránsito, eliminación a solicitud y revisión de políticas de cada proveedor. El diseño toma como referencia las categorías OWASP para aplicaciones LLM.

# 10. Hoja de ruta propuesta para el MVP

| Fase                    | Entregable verificable                                                                                        | Prioridad |
|-------------------------|---------------------------------------------------------------------------------------------------------------|-----------|
| 1\. Fundación           | Monorepo, CI, tokens, UI React base y API Python ejecutables; contratos de servicios.                         | P0        |
| 2\. Identidad y fuentes | Control de acceso por organización, documentos sintéticos, recuperación con referencias y pruebas cruzadas.   | P0        |
| 3\. Formación           | Invitaciones, rutas por rol, asistente contextual con citas y reporte de avance.                              | P0        |
| 4\. Ingeniería          | Semgrep, dos jueces especializados, árbitro de evidencia y reporte trazable.                                  | P0        |
| 5\. Calidad             | Pruebas negativas, permisos, tasas de uso, errores, accesibilidad y medición de resultados.                   | P0        |
| 6\. Presentación        | Demostración reproducible, capturas, documentación de instalación y video de uso.                             | P0        |
| 7\. Despliegue          | Pruebas del entorno y accesibilidad de los enlaces antes de una presentación pública.                         | Entrega   |
| Evolución               | SSO, conectores reales, inferencia privada y ajuste fino opcional; jamás requisito de funcionamiento inicial. | P2        |

## 10.1. Desarrollo paralelo asistido por IA: propuesta de división de trabajo

- Equipo de producto/UX: implementa diseño React, accesibilidad, onboarding y flujo de invitación. Puede apoyarse en un agente de UI, pero hace revisión visual y de permisos.

- Equipo backend/DevOps: crea FastAPI, Auth, separación multiempresa, base de datos, Docker Compose y CI; usa asistente de programación para scaffolding, tests y migraciones.

- Equipo IA/agentes: construye adaptadores DeepSeek/Qwen, RAG, evaluador/árbitro y esquemas Pydantic; genera datos sintéticos y pruebas comparativas.

- Integrador/revisor humano: valida PRs, seguridad, pruebas E2E, presupuestos, deploy y grabación. Una persona puede cubrir varios roles si el equipo es pequeño.

Protocolo de colaboración: issue pequeña → prompt con contrato/criterios de aceptación → rama/PR → revisión humana → lint, typecheck y pytest → integración en main. El código generado por IA se evalúa como cualquier aporte externo; sin dar a los agentes acceso a producción, llaves, secretos o repositorios de clientes.

## 10.2. Qué debe funcionar realmente en la entrega

Demostración P0: (1) empresa ficticia con documentos y políticas propias; (2) invitación de usuario y mentor que cita fuentes; (3) repositorio sintético revisado con Semgrep + dos jueces y árbitro; (4) reporte con hallazgos trazables y decisión humana; (5) configuración visible de proveedor y fallback, sin exponer credenciales. El experimento LoRA es P2 y NO bloquea la entrega.

# 11. Validación del impacto y calidad

| **Métrica**                            | **Cómo medir**                                                | **Meta del MVP (objetivo, no resultado)**             |
|----------------------------------------|---------------------------------------------------------------|-------------------------------------------------------|
| **Tiempo de orientación**              | Mediana en escenario guiado vs consulta manual de manuales.   | Demostrar reducción en una prueba simulada.           |
| **Respuestas respaldadas**             | % de respuestas corporativas con cita correcta y accesible.   | ≥ 90 % en batería curada.                             |
| **Aislamiento por tenant**             | Intentos de lectura cruzada en API y RAG.                     | 0 accesos exitosos en pruebas.                        |
| **Precisión de hallazgos**             | Hallazgos confirmados por especialista / hallazgos mostrados. | Publicar precision observada; no inventar porcentaje. |
| **Cobertura del reporte**              | % de hallazgos con archivo, línea, evidencia y mitigación.    | 100 % de hallazgos visibles.                          |
| **Tiempo de finalización de revisión** | Mediana por repositorio pequeño de prueba.                    | Medición reproducible en demo.                        |
| **UX**                                 | Tareas completadas y errores durante prueba con 3–5 personas. | Corrección de bloqueos de recorrido.                  |

# 12. Riesgos y decisiones de producto

| **Riesgo**                                    | **Impacto** | **Respuesta**                                                                                                                              |
|-----------------------------------------------|-------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| **APIs gratuitas sin disponibilidad**         | Alto        | Demo con proveedor fallback, fixtures controlados y backoff; no prometer uso ilimitado.                                                    |
| **Revisiones con falsos positivos**           | Alto        | Separar riesgo/severidad de certeza; revisión humana; explicación de desacuerdos.                                                          |
| **Exceso de funcionalidades**                 | Alto        | Tres flujos hero, datos sintéticos y definición de terminado por pantalla.                                                                 |
| **Complejidad de aislamiento multiempresa**   | Crítico     | tenant_id en operaciones, tests adversariales y nunca reutilizar cache entre tenants.                                                      |
| Confusión entre motor de agentes y LLM propio | Medio       | Nombrar modelos externos y explicar qué componentes originales construye el equipo: orquestación, permisos, RAG, revisión, UI y auditoría. |
| Integración de proveedores y términos de uso  | Alto        | Revisar licencias, retención, región, precio, cuota y permiso antes de enviar datos a cualquier API externa.                               |
| **Dependencia de Internet para demo**         | Medio       | Video de respaldo y respuestas sintéticas etiquetadas cuando se necesite.                                                                  |

# 13. Evidencias y entregables verificables

- Repositorio con código, LICENSE coherente, README de arranque con Docker Compose y variables .env.example sin claves.

- Demo desplegada: organización ficticia, usuario nuevo, documentos sintéticos, revisión de repositorio de pruebas y reporte reproducible.

- Demostración técnica breve: problema → configuración → incorporación → revisión multiagente → evidencia y límites.

- Capturas de los tres flujos clave; diagrama de arquitectura y declaración exacta de modelos y APIs utilizados.

- Aviso de alcance: herramienta de apoyo, no certificación de seguridad; decisiones finales en manos humanas.

# 14. Declaración del alcance y componentes propios

Declaración propuesta: “NÓDICA es una plataforma empresarial multiagente con backend Python/FastAPI, sistema RAG con control de acceso, revisión de código respaldada por herramientas estáticas y un árbitro de resultados. Integra modelos de lenguaje preexistentes mediante adaptadores intercambiables; estos modelos no han sido preentrenados por el equipo. El desarrollo se apoya en asistentes de programación bajo supervisión, pruebas y control de versiones”. Los proveedores se documentarán según la integración efectivamente desplegada.

Si se inicia una prueba de LoRA, comunicar modelo base, origen autorizado del dataset, tamaño, objetivo, estado, limitaciones y métricas observadas. No declarar adaptación finalizada si el experimento permanece en curso.

# Fuentes y documentación de referencia

- **OpenCode, agentes y SDK —** https://opencode.ai/

- **OpenCode, proveedores —** https://opencode.ai/docs/providers/

- **OpenRouter, modelos gratuitos y límites —** https://openrouter.ai/collections/free-models

- **Semgrep Community Edition —** https://semgrep.dev/products/community-edition/

- **OWASP Top 10 LLM —** https://owasp.org/projects/top-10-for-large-language-model-applications/

- **FastAPI, tareas y proceso —** https://fastapi.tiangolo.com/tutorial/background-tasks/

- **GitHub Code Scanning —** https://docs.github.com/en/code-security/concepts/code-scanning/setup-types

- DeepSeek — API oficial y compatibilidad — https://api-docs.deepseek.com/guides/responses_api/

- Alibaba Cloud Qwen — API compatible OpenAI — https://www.alibabacloud.com/help/en/model-studio/compatibility-of-openai-with-dashscope

- LangGraph — orquestación y control humano — https://docs.langchain.com/oss/python/langgraph/overview



---

# Adenda de implementación · revisión 1.3 · 23 de noviembre de 2026

Esta adenda **actualiza la fotografía técnica** que las secciones anteriores describen como arquitectura objetivo. El alcance final sigue siendo una plataforma empresarial segura, pero el estado actual se divide en: frontend navegable publicado en su rama; backend fase 04 entregado en ZIP con pruebas locales; integración frontend/backend pendiente.

## A. Modelo operativo revisado: cores realmente independientes

![Arquitectura actual y futura](media/nodica_agentes_fase04_es.png)

La plataforma se organiza en cuatro roles con fronteras reales:

- **Learning Core:** agente autónomo de capacitación, con prompt pedagógico, currículo de demostración, fuentes aprobadas y memoria efímera de sesión. No depende de Code Core para responder preguntas de bienvenida, procedimientos y ruta didáctica. Puede delegar una revisión solo mediante el endpoint tipado y autorizado `POST /api/v1/training/delegate-review`.
- **Code Core:** núcleo técnico que recibe revisiones, decide a cuáles auditores convocar por foco, solicita perspectivas y forma un resumen contrastado con evidencia estática. No actúa como capacitador genérico ni comparte un chat global con todos los agentes.
- **Auditor de seguridad:** un contexto nuevo por invocación con su prompt especializado, líneas acotadas y reglas aprobadas por servidor. Busca riesgos; no ejecuta exploits ni cambia archivos.
- **Auditor de calidad:** otro contexto nuevo por invocación, centrado en calidad, mantenibilidad y defectos observables. No hereda memoria del auditor de seguridad.

**Comunicación:** el Core puede invocar a los auditores; los auditores devuelven respuestas estructuradas. El Learning Core solo recibe el resultado limitado del Code Core cuando existe una solicitud explícita. Ningún auditor modifica prompts, políticas o privilegios.

## B. Memoria, RAG y adaptación del modelo

La identidad de NÓDICA reside en prompts versionados, contratos Python, políticas del servidor, recuperadores aprobados y reglas de negocio, **no** en un entrenamiento de pesos desde cero. El Learning Core ya tiene memoria efímera local y recuperación lexical sobre currículo sintético. La memoria persistente autorizada, la ingesta segura de PDF/Word, la segmentación por organización, embeddings, vector store y citas con ACL son **pendientes**. El fine-tuning con LoRA/QLoRA es una investigación posterior, no condición de funcionamiento del MVP.

## C. Lo que está hecho, lo que todavía no

| Componente | Estado honesto |
|---|---|
| Frontend React/TypeScript | Prototipo de navegación y módulos simulados en `feature/frontend`, commit `40875f6`; build reportado exitoso |
| Code Core, auditores y Learning Core | Implementación de demostración contenida en el ZIP de fase 04; no afirmar que está desplegada |
| Proveedores DeepSeek/Qwen | Adaptadores y configuración por rol; uso externo deshabilitado por defecto |
| Seguridad | Reglas del servidor, guardia de token demo, sin ejecución y salidas contrastadas; **falta autenticación y ACL reales** |
| Gateway, RabbitMQ y microservicios | Fronteras diseñadas, compose de desarrollo y publisher opcional; **sin worker consumidor productivo** |
| Integración UI/API | No realizada aún; frontend guarda datos locales y simula el consejo |

## D. API y estados de fallo

La fase 04 proporciona `/api/v1/training/ask`, `/api/v1/training/delegate-review`, `/api/v1/reviews/scan`, `/api/v1/reviews/council`, `/api/v1/agents/status`, `/api/v1/assistant/ask` y salud. En ausencia de consentimiento, configuración o capacidad externa, no se debe fingir razonamiento LLM: se devuelve estado local/estático, rechazo justificado o error acotado. Los auditores tienen presupuesto de salida reducido respecto al Core; el Learning Core tiene presupuesto separado. Las cuotas reales, fallback con acuerdo de tratamiento de datos y observabilidad son desarrollo futuro.

## E. Seguridad y trabajo distribuido

El contenido de documentos, proyectos y respuestas de otros modelos es **dato no confiable**, incluso cuando aparece junto a instrucciones manipuladoras. Hay que validar contratos en Python, limitar fragmentos y rechazar acciones no autorizadas. El token compartido de demo no equivale a autenticación multiempresa. Se requiere un gateway con TLS/OIDC, autorización por organización y recurso, manejo de secretos, política de egreso y pruebas adversariales antes de procesar datos reales.

**Roles del equipo:** responsable A conserva Code Core, Learning Core y experiencia; responsable B implementa identidad/ACL, conectores seguros y fallback, control de cuotas, RAG filtrado por permisos y RabbitMQ/worker. En ambos casos, PRs y pruebas, sin alterar `apps/web/` desde `feature/backend`.

**Referencia de estado:** [`NODICA_Estado_Implementacion_ES.md`](NODICA_Estado_Implementacion_ES.md). La especificación original conserva decisiones de producto objetivo; esta adenda tiene precedencia para el estado de implementación.
