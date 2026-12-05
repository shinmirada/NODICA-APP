> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

> **CORTE HISTÓRICO (v1.3, 23 de noviembre de 2026):** frontend ampliado publicado en su rama, backend fase 04 entregado como paquete de demostración, integración full-stack y seguridad empresarial aún pendientes. Véase la adenda al final y [estado de implementación](NODICA_Estado_Implementacion_ES.md). Las secciones que describen el producto final son objetivos, no servicios desplegados.

**DOCUMENTO 02 / UI UX Y SISTEMA VISUAL**

**Diseño de interfaz y experiencia**

Especificación visual y funcional para React + TypeScript + Vite + Tailwind CSS y núcleo de agentes Python/FastAPI.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>IDEA CENTRAL</strong></p>
<p>Una interfaz empresarial reconocible desde el primer segundo: tipografía precisa, navegación contenida, azul eléctrico para acción, cian para inteligencia y evidencia como núcleo de la experiencia.</p></th>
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

# 1. Dirección de diseño y principios

NÓDICA no debe parecer una plantilla administrativa genérica ni una sala de chat aislada. Es el espacio de trabajo de un AGENTE EMPRESARIAL PROPIO sobre modelos existentes: el usuario reconoce su rol, su siguiente paso, las fuentes disponibles, el agente que respondió y las evidencias de una revisión. La interfaz no afirma que el sistema haya entrenado un modelo nuevo.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>CONCEPTO VISUAL</strong></p>
<p>CALMA OPERATIVA + PRECISIÓN TÉCNICA. Bases azul noche, superficies claras, acentos intensos usados con moderación y una estructura persistente de navegación. Una sola identidad visual universal para todas las empresas; cada tenant añade nombre/logotipo sin romper los patrones de interfaz.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

| **Referencia**                           | **Qué se adopta**                                                            | **Qué no se copia**                                                          |
|------------------------------------------|------------------------------------------------------------------------------|------------------------------------------------------------------------------|
| **Claude / asistentes conversacionales** | Editor de mensajes legible, tono humano, bloques de código y citas visibles. | Estructura exacta, iconos propietarios, identidad, composición de marca.     |
| **Linear / herramientas de equipos**     | Jerarquía limpia, comandos rápidos, estados visibles, foco en tarea.         | Componentes o estilos idénticos.                                             |
| **Notion / knowledge workspaces**        | Información modular, navegación clara y documentos estructurados.            | Exceso de bloques y edición sin controles.                                   |
| **OpenCode / agentes de código**         | Roles de agentes, permisos y trazabilidad de ejecuciones.                    | Terminal como única forma de uso: la web será comprensible para no técnicos. |

# 2. Sistema cromático derivado de las referencias

Las tres referencias visuales compartidas orientan la marca. Se conservan sus tonos de azules, índigo, cian y verde profundo. Se añaden blanco y fondos neutros utilitarios para maximizar legibilidad de aplicaciones de trabajo.

## 2.1. Paleta principal: estructura y profundidad

| **Color**         | **HEX**  | **Uso recomendado**                                                 |
|-------------------|----------|---------------------------------------------------------------------|
| **Midnight Navy** | \#1A1A44 | Navegación, títulos principales y superficies oscuras.              |
| **Deep Ink**      | \#0C0726 | Texto premium sobre superficies claras; fondos profundos puntuales. |
| **French Slate**  | \#37406E | Selección en barra lateral, contenedores destacados.                |
| **Muted Indigo**  | \#5F6F92 | Texto secundario, metadatos, indicadores discretos.                 |
| **Steel Blue**    | \#91A3B6 | Bordes secundarios y estados deshabilitados.                        |
| **Cloud Grey**    | \#CED6DB | Fondos de chips, líneas y superficies auxiliares.                   |
| **Near Black**    | \#000001 | Solo contraste extremo; evitar como fondo dominante.                |

## 2.2. Paleta de interacción y asistencia

| **Color**             | **HEX**  | **Uso recomendado**                                                   |
|-----------------------|----------|-----------------------------------------------------------------------|
| **Electric Sapphire** | \#405FFA | Botones primarios, enlaces activos, progreso.                         |
| **Strong Cyan**       | \#09BBC8 | Indicadores de IA, marcas visuales, estados informativos no críticos. |
| **Frozen Water**      | \#D9FCED | Bloques del asistente y fondos positivos suaves.                      |
| **Twilight Indigo**   | \#3B3664 | Tarjetas y divisores de secciones especiales.                         |
| **Evergreen**         | \#07240F | Superficie oscura auxiliar; no equivalente por sí solo a “éxito”.     |

## 2.3. Azules alternativos y extensiones

| **Color**         | **HEX**  | **Uso recomendado**                                    |
|-------------------|----------|--------------------------------------------------------|
| **Icy Blue**      | \#AED5F5 | Información contextual y tips de formación.            |
| **Azure Blue**    | \#367ADF | Hover secundarios y visualización de información.      |
| **Fresh Sky**     | \#4FACE5 | Visualizaciones / ilustraciones en áreas no críticas.  |
| **French Blue**   | \#394988 | Superficies acentuadas de panel lateral.               |
| **Charcoal Blue** | \#353A4C | Texto secundario en modo claro / superficies técnicas. |

|          |          |          |          |          |          |          |
|----------|----------|----------|----------|----------|----------|----------|
| \#CED6DB | \#91A3B6 | \#5F6F92 | \#37406E | \#1A1A44 | \#0C0726 | \#000001 |

Normas de contraste: texto principal en \#1A1A44 / \#0C0726 sobre claro; \#405FFA con texto blanco en botones tras verificar el contraste; \#09BBC8 y \#4FACE5 se usan preferentemente con texto oscuro, no como texto pequeño sobre blanco. Los estados de error/éxito no dependen únicamente del color.

# 3. Tipografía, densidad y geometría

| **Token**                 | **Valor**                                        | **Criterio**                                                  |
|---------------------------|--------------------------------------------------|---------------------------------------------------------------|
| **Fuente primaria**       | Inter / fallback system-ui, Segoe UI, sans-serif | Neutral, empresarial y legible a distintas resoluciones.      |
| **Titular de página**     | 32–36 px / semibold o bold                       | Una sola idea por vista; evitar títulos gigantes permanentes. |
| **Encabezado de sección** | 22–26 px / semibold                              | Distingue módulos y decisiones.                               |
| **Cuerpo de lectura**     | 15–16 px / regular; línea 1.5                    | Área conversacional y documentación.                          |
| **Metadatos y etiquetas** | 12–13 px / medium                                | No bajar de 12 px en la interfaz final.                       |
| **Código**                | ui-monospace, SFMono-Regular, Consolas           | Monaco Editor para selección y líneas.                        |
| **Espaciado**             | Escala 4, 8, 12, 16, 24, 32, 48 px               | Densidad predecible entre componentes.                        |
| **Radio**                 | 12 px botones; 16 tarjetas; 20–24 módulos        | Redondeado sutil y consistente; no “pill” en todo.            |
| **Elevación**             | Borde 1 px + sombra suave solo flotantes         | No abusar de glow, glassmorphism o gradientes.                |

# 4. Arquitectura de información

| **Zona**                         | **Contenido**                                                                             | **Acceso**                                       |
|----------------------------------|-------------------------------------------------------------------------------------------|--------------------------------------------------|
| **Barra lateral permanente**     | Inicio · Mi aprendizaje · Asistente IA · Revisión de código · Documentos · Administración | Se ocultan módulos sin permiso, no solo botones. |
| **Header universal**             | Breadcrumb, búsqueda global/comandos, organización, perfil, avisos.                       | Todas las rutas de escritorio.                   |
| **Lienzo central**               | Tarea activa: curso, conversación, código o reporte.                                      | Espacio principal sin ruido.                     |
| **Inspector lateral contextual** | Fuentes, evidencias, detalles, actividad o permisos.                                      | Solo cuando aporta valor; plegable.              |
| **Centro de administración**     | Usuarios, rutas, fuentes, políticas, modelos, presupuesto, auditoría.                     | ADMIN / TENANT_OWNER.                            |
| **Panel responsive**             | Barra lateral convertida en drawer; inspector como pestaña/sheet.                         | Móvil y tablet.                                  |

# 5. Pantalla 01 · Inicio: Workspace contextual

<img src="./media/ui_dashboard.png" style="width:6.51575in;height:3.25787in" alt="Wireframe conceptual 01. Panel principal (contenido y cifras ficticias para diseñar el flujo)." />

Wireframe conceptual 01. Panel principal (contenido y cifras ficticias para diseñar el flujo).

Objetivo: que el colaborador vea qué debe hacer ahora sin navegar por módulos. Hero de capacitación a la izquierda y acceso asistido a la derecha. Tarjetas inferiores agrupan actividades sin competir con la acción principal.

- CTA primario: “Continuar capacitación”. CTA secundario: “Abrir el asistente”.

- El progreso es específico por programa y usuario; nunca una cifra generada por IA.

- Estado vacío para usuario nuevo: “Aún no tienes una ruta asignada. Consulta con tu responsable”.

- La organización aparece siempre en la navegación; no se mezcla contenido de distintos tenants.

# 6. Pantalla 02 · Incorporación: mentor guiado

<img src="./media/ui_onboarding.png" style="width:6.51575in;height:3.25787in" alt="Wireframe conceptual 02. Ruta de incorporación y mentor de consultas con referencia a la fuente." />

Wireframe conceptual 02. Ruta de incorporación y mentor de consultas con referencia a la fuente.

La secuencia se construye alrededor de tareas pequeñas y verificables: bienvenida, herramientas, políticas, proceso y una actividad final. El mentor no hace evaluaciones laborales; ayuda a comprender requisitos y consultar el material autorizado.

| **Estado**                | **Conducta UX**                                                                               |
|---------------------------|-----------------------------------------------------------------------------------------------|
| **Pendiente**             | Lista el módulo y el motivo de su relevancia, sin permitir saltar prerequisitos obligatorios. |
| **En curso**              | Mantiene avance por paso y botón de retomar; microactividad opcional.                         |
| **Completado**            | Marca completado solo cuando se cumplen las condiciones establecidas.                         |
| **Sin fuente vigente**    | “No encuentro una instrucción aprobada para ese proceso”; permite escalar a un humano.        |
| **Contenido actualizado** | Aviso claro de la versión del documento y de qué cambió.                                      |

# 7. Pantalla 03 · Revisión multiagente de código

<img src="./media/ui_review.png" style="width:6.51575in;height:3.25787in" alt="Wireframe conceptual 03. Explorador, código y evidencias en una sola experiencia." />

Wireframe conceptual 03. Explorador, código y evidencias en una sola experiencia.

Es la experiencia diferenciadora de NÓDICA: un revisor técnico entiende dónde está el problema, por qué fue marcado, qué pruebas lo respaldan y qué incertidumbre sigue abierta. La interfaz nunca disfraza una hipótesis del LLM como vulnerabilidad confirmada.

| **Área**             | **Requisito UI/UX**                                         | **Regla**                                                            |
|----------------------|-------------------------------------------------------------|----------------------------------------------------------------------|
| **Explorador**       | Jerarquía de archivos y filtro por estado                   | Solo archivos autorizados; señal visual de archivos omitidos.        |
| **Centro de código** | Monaco, números de línea, selección contextual              | Fragmentos mínimos, no enviar repositorio completo innecesariamente. |
| **Inspector**        | Hallazgo, evidencia, jueces, árbitro, severidad y confianza | Mostrar discrepancias y opción de marcar falso positivo.             |
| **Resumen superior** | Archivos, estado, duración y hallazgos                      | No usar “100 % seguro” ni puntaje global arbitrario.                 |
| **Acción**           | Exportar reporte y enviar a revisión                        | Ninguna corrección automática sin vista previa y aprobación.         |

# 8. Pantalla 04 · Asistente empresarial con fuentes

Diseño de conversación en dos columnas: historial/contexto a la izquierda y respuesta centrada, con citas enlazables a la política usada. Un inspector revela título, versión, ámbito, fecha de actualización y fragmentos citados.

**01** Al abrir, un estado orientador propone tareas reales: “Entender mi ruta”, “Buscar un procedimiento” o “Consultar una revisión”.

**02** Al escribir, el compositor explica el ámbito actual: “Respondiendo con documentos autorizados de Empresa X”.

**03** El sistema recupera documentos, formula la respuesta y despliega fuentes accesibles.

**04** Si faltan fuentes, dice “No tengo información suficiente para afirmarlo” y propone consultar al líder.

**05** Al guardar una preferencia en memoria, muestra alcance, finalidad y opción de eliminarla.

# 9. Pantallas 05–07 · Administración, políticas e informes

| **Pantalla**                 | **Componentes principales**                                                | **Acciones / estados**                                                                      |
|------------------------------|----------------------------------------------------------------------------|---------------------------------------------------------------------------------------------|
| **Configuración de empresa** | Identidad, equipos, roles, política por proyecto y modelos aprobados       | Guardar borrador, publicar versión, ver cambios, desactivar proveedor.                      |
| **Centro documental**        | Listado con versión, clasificación, alcance, propietario y última revisión | Subir, validar, publicar, archivar y reindexar; rechazar credenciales.                      |
| **Reporte técnico**          | Resumen, tabla por severidad, hallazgo expandible, citas y exportación     | Confirmar, descartar falso positivo, registrar responsable, exportar JSON/PDF en evolución. |

# 10. Comportamiento responsive y accesibilidad

| **Vista**           | **Composición**                                                                     | **Límites**                                                       |
|---------------------|-------------------------------------------------------------------------------------|-------------------------------------------------------------------|
| **Desktop ≥ 1280**  | Sidebar 248–268 px; header 72–88; contenido 960–1440; inspector 320–380.            | No más de tres columnas simultáneas.                              |
| **Tablet 768–1279** | Sidebar colapsable; contenido elástico; inspector flotante.                         | La herramienta de código puede usar pestañas para evidencia.      |
| **Móvil \< 768**    | Header compacto, navegación drawer y tarjetas en una columna.                       | La revisión se consulta: no forzar 3 paneles estrechos.           |
| **Accesibilidad**   | WCAG 2.2 AA como objetivo; navegación con teclado, focus visible, etiquetas y ARIA. | Contraste de texto, zoom 200 %, estados no basados solo en color. |
| **Movimiento**      | 150–220 ms en interacciones breves; reducir movimiento si prefiere.                 | Evitar fondo animado continuo y gradientes distractores.          |

# 11. Componentes: contratos visuales y estados

| **Componente**     | **Variantes**                               | **Estados obligatorios**                        |
|--------------------|---------------------------------------------|-------------------------------------------------|
| **Button**         | primary / secondary / text / destructive    | idle, hover, focus, loading, disabled           |
| **NavItem**        | active / inactive / collapsed               | focus, selected, permission-hidden              |
| **SourceCitation** | inline / card / drawer                      | loading, available, inaccessible, stale         |
| **FindingCard**    | critical / high / medium / low / info       | unverified, confirmed, false-positive, disputed |
| **AgentTrace**     | judge / arbitrator / static                 | running, completed, timeout, provider-error     |
| **UploadZone**     | documents / source code                     | idle, drag-over, validating, rejected, indexed  |
| **LearningStep**   | required / optional                         | locked, ready, in-progress, completed           |
| **EmptyState**     | no results / no permission / setup required | primary next action, help link                  |

# 12. UX writing: lenguaje confiable

| **Situación**           | **Evitar**                    | **Texto recomendado**                                                     |
|-------------------------|-------------------------------|---------------------------------------------------------------------------|
| **Falta de evidencia**  | “He confirmado que…”          | “No encuentro una fuente aprobada que lo confirme”.                       |
| **Hallazgo de IA**      | “Vulnerabilidad definitiva”   | “Riesgo probable · pendiente de revisión humana”.                         |
| **Sin autorización**    | “Error 403”                   | “No tienes permiso para consultar este recurso”.                          |
| **Carga de documentos** | “Procesando…” indefinidamente | “Analizando documento 2 de 3 · podrás continuar al terminar”.             |
| **Guardado de memoria** | “Recordaré todo”              | “Guardaré esta preferencia para tus futuras sesiones. Puedes eliminarla”. |
| **Fallo proveedor**     | “La IA se rompió”             | “El proveedor no respondió. Reintentar o usar otro modelo autorizado”.    |

# 13. Sistema técnico frontend

React, TypeScript, Vite y Tailwind CSS constituyen el frontend; Python + FastAPI es el backend de agentes. Las llamadas a DeepSeek, Qwen u otros proveedores se realizan desde la API, no desde el navegador. La UI muestra resultados y trazas, nunca claves; la autorización se aplica de nuevo en el servidor.

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th>src/<br />
app/ # Router, providers, auth boundary<br />
features/<br />
onboarding/ # Rutas, módulos, mentor<br />
assistant/ # Chat, citas, memoria<br />
code-review/ # Explorer, Monaco, findings, trace<br />
company-admin/ # Políticas, usuarios, modelos, documentos<br />
components/ui/ # Button, Modal, Drawer, Badge, Toast<br />
design/ # tokens.css, typography, spacing<br />
lib/api/ # typed client, auth, errors<br />
lib/schemas/ # Zod / validación de respuestas<br />
hooks/ # queries, keyboard, responsive</th>
</tr>
</thead>
<tbody>
</tbody>
</table>

Dependencias sugeridas, sin obligarse a instalarlas todas: React Router para rutas, TanStack Query para estado de servidor, React Hook Form + Zod para formularios, Monaco Editor para código y Lucide React para iconografía consistente. Preferir componentes accesibles y testear teclado antes de introducir animaciones.

## 13.1. Componentes de IA empresarial y estado verificable

- AIProviderStatus: estado del proveedor activo (DeepSeek, Qwen o alternativo), latencia percibida y modo degradado; nunca muestra claves, modelos no configurados como disponibles ni promete gratuidad.

- AgentTrace: pasos etiquetados “recuperó política”, “aplicó regla”, “juez de seguridad”, “juez de arquitectura” y “árbitro”; permite inspeccionar evidencia y duración sin mostrar razonamientos privados del modelo.

- EvidencePanel: fuente, versión, líneas, resultado estático, nivel de confianza y botón “revisión humana pendiente”. El usuario puede distinguir con claridad un diagnóstico de una hipótesis.

- LearningExperiment: sección de laboratorio opcional y exclusiva de administradores, etiquetada “experimental”, con modelo base, dataset sintético, versión y métricas, si se habilita un futuro ajuste fino.

La visualización pública se concentra en onboarding, asistencia y revisión; la configuración de proveedores y el laboratorio de modelos son áreas administrativas, no elementos invasivos del panel principal.

# 14. Tokens visuales iniciales

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th>:root {<br />
--bg-canvas: #F5F8FD;<br />
--surface: #FFFFFF;<br />
--surface-ai: #D9FCED;<br />
--ink: #1A1A44;<br />
--ink-secondary: #5F6F92;<br />
--nav-bg: #1A1A44;<br />
--nav-active: #37406E;<br />
--brand-primary: #405FFA;<br />
--brand-ai: #09BBC8;<br />
--border-subtle: #DCE5EF;<br />
--radius-control: 12px;<br />
--radius-card: 18px;<br />
--space-unit: 4px;<br />
--font-ui: 'Inter', system-ui, sans-serif;<br />
}</th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 15. Sistema de recorridos por rol

| **Rol**               | **Recorrido esencial**                                             | **Resultado verificable**                                |
|-----------------------|--------------------------------------------------------------------|----------------------------------------------------------|
| **Colaborador nuevo** | Invitación → bienvenida → módulo → mentor → verificación           | Avance guardado y consulta con fuente.                   |
| **Desarrollador**     | Elegir repo autorizado → análisis → detalle → contraste → exportar | Hallazgo visible con evidencia y estado de verificación. |
| **Líder técnico**     | Recibe revisión → confirma/descarta → asigna acción                | Auditoría de quién decidió y por qué.                    |
| **Administrador**     | Crear tenant → configurar roles → subir política → publicar ruta   | Nuevo integrante ve solo conocimiento autorizado.        |

## 15.1. Nuevo recorrido para configuración del motor de agentes

Administración → Inteligencia empresarial → Proveedores y agentes: conectar proveedor desde servidor, elegir modelo para mentor/juez/árbitro, revisar políticas de retención, límites de uso y probar una consulta sintética. La pantalla muestra “configurado”, “sin conectar”, “en mantenimiento” o “cuota agotada”, con recomendaciones accionables.

Administración → Reglas de empresa: definir política de código, estándares, documentos aprobados y responsables de revisión. Cambiar el proveedor no altera el diseño visual ni la identidad corporativa; el usuario final ve un único mentor coherente.

# 16. QA de UX y definición de terminado

- Navegación por teclado completa: tabs, escape para modal, indicadores visibles y sin foco atrapado.

- Todos los estados asíncronos tienen skeleton/loading, timeout, reintento, cancelación y error legible.

- No hay textos sobrepuestos a capturas, tarjetas ni tablas a 1366×768, 1440×900, 768×1024 y 390×844.

- El usuario puede determinar de qué empresa proviene cada documento o revisión sin entrar a ajustes.

- El inspector de hallazgos distingue severidad, confianza, fuente y decisión humana.

- La demo incluye estados vacíos, error del proveedor y ausencia de documentos, no solo la ruta feliz.

- En componentes de evidencia, no se exhibe el contenido completo de secretos ni se mezclan resultados de empresas.

# 17. Entregables de diseño para la implementación

| **Artefacto**                  | **Contenido**                                                                     | **Prioridad** |
|--------------------------------|-----------------------------------------------------------------------------------|---------------|
| **UI kit**                     | Colores, tipografía, botones, inputs, navegación, citas, findings y empty states. | P0            |
| **Tres pantallas hero**        | Inicio / onboarding / revisión de código con datos sintéticos.                    | P0            |
| **Consola de admin mínima**    | Usuarios, documentos y políticas; alcance delimitado.                             | P0            |
| **Prototipo navegable**        | Recorrido conectado de invitación, mentor y revisión.                             | P0            |
| **Pruebas de UX**              | Teclado, accesibilidad, responsive y errores.                                     | P0            |
| **Sistema de marca extendido** | Tema oscuro completo, ilustraciones y motion avanzado.                            | P2            |

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>REGLA DE IDENTIDAD</strong></p>
<p>La marca puede ser compartida entre empresas; el conocimiento y los permisos no. Mantener un diseño universal permite ahorrar mantenimiento, mejorar la usabilidad y concentrar la personalización en políticas, roles, rutas, fuentes y modelos, no en cambiar indiscriminadamente cada pantalla.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

# 18. Especificación de interacción y retroalimentación

| **Evento**                         | **Respuesta visual**                                  | **Regla de experiencia**                                   |
|------------------------------------|-------------------------------------------------------|------------------------------------------------------------|
| **Primera entrada por invitación** | Saludo, empresa visible y paso actual.                | Nunca mostrar rutas o documentos ajenos a su organización. |
| **Respuesta de IA con fuente**     | Cita visible y panel lateral con versión.             | Permitir abrir contexto sin salir de la tarea.             |
| **Respuesta de IA sin fuente**     | Estado de incertidumbre + acción de escalar.          | No crear citas inexistentes ni usar lenguaje de certeza.   |
| **Escaneo en ejecución**           | Progreso por fase; estados de jueces individuales.    | Mostrar cuánto se ha procesado, no porcentajes ficticios.  |
| **Desacuerdo de jueces**           | Chip “Discrepancia” + argumentos comparables.         | La discrepancia no desaparece por síntesis del árbitro.    |
| **Timeout de proveedor**           | Aviso discreto con reintento y alternativa aprobada.  | Conservar trabajo y metadatos de la revisión.              |
| **Publicación de política**        | Confirmación, número de versión y detalle de cambios. | La nueva versión no elimina el historial de decisiones.    |

# 19. Guion de recorrido demostrable para prototipo

**01** Administrador: crear la empresa ficticia “Horizonte Labs”, publicar guía de incorporación y asignar un rol de ingeniería.

**02** Nuevo colaborador: abrir invitación, completar un módulo y preguntar al mentor cómo crear una rama de trabajo.

**03** Asistente: citar el documento oficial, señalar su versión y responder de forma prudente a una pregunta no cubierta.

**04** Desarrollador: cargar un repositorio sintético con un error conocido y lanzar escaneo local + consejo de agentes.

**05** Revisor: abrir un hallazgo en su línea, comparar evidencias de los jueces y decidir “confirmar” o “descartar”.

**06** Presentador: mostrar el historial de acciones, límite de confidencialidad y las métricas reales observadas.

## 19.1. Presentación del MVP con ayuda de agentes de desarrollo

La demo muestra NÓDICA como agente operativo y no como LLM entrenado por el equipo. Puede explicarse que OpenCode y otros asistentes ayudaron a construir componentes del producto, mientras el núcleo Python organiza los agentes que usan los empleados. El laboratorio de ajuste fino, si existe, aparece separado y rotulado como exploratorio.

# 20. Criterios de aceptación antes de implementar

- El usuario puede llegar del enlace de invitación al primer módulo sin instrucciones externas.

- Una duda sobre política produce como mínimo título y versión de la fuente o abstención explícita.

- El reporte de revisión permite localizar una línea real, no solo visualizar una evaluación narrativa.

- Una solicitud a otra organización devuelve acceso denegado y no filtra nombres o fragmentos.

- El flujo con proveedor de IA caído muestra un mensaje accionable, sin pantalla bloqueada.

- Las capturas de presentación preservan el contraste, la jerarquía de acción y la navegación entre módulos.

- Implementación: el frontend jamás expone API keys de Qwen/DeepSeek ni combina datos de empresas en una misma vista.

- Estados de resultado: “confirmado por prueba”, “coincidencia de agentes” y “pendiente de validación” se distinguen semánticamente, no solo por color.

- El selector de proveedor refleja únicamente servicios operativos configurados por la empresa; cada fallo ofrece reintento/fallback autorizado.

# Fuentes y documentación de referencia

- **OpenCode, agentes personalizados y permisos —** https://opencode.ai/

- **OpenRouter, políticas y modelos —** https://openrouter.ai/collections/free-models

- **OWASP, riesgos en aplicaciones LLM —** https://owasp.org/projects/top-10-for-large-language-model-applications/

- **Referencias cromáticas —** Tres paletas proporcionadas para la definición de identidad visual del proyecto

- DeepSeek API — https://api-docs.deepseek.com/guides/responses_api/

- Alibaba Cloud Qwen API — https://www.alibabacloud.com/help/en/model-studio/compatibility-of-openai-with-dashscope

- LangGraph — https://docs.langchain.com/oss/python/langgraph/overview

Referencia técnica inicial: noviembre de 2026. La marca y los tokens visuales son independientes del proveedor de modelos.


---

# Adenda UI/UX · revisión 1.3 · 23 de noviembre de 2026

El diseño sigue las tres paletas originales; el frontend de referencia **ya es una demostración navegable** en `feature/frontend` (commit `40875f6`), no solo bocetos. Sin embargo, los estados de IA, autenticación, invitaciones y revisión de código son **simulados**; todavía no están integrados con la API del backend.

## A. Inventario de pantallas y brechas

| Experiencia | Demostración disponible | Conexión/seguridad pendiente |
|---|---|---|
| Inicio por rol | Navegación, resumen, accesos y estados por rol | Identidad real, permisos desde servidor |
| Capacitación | Cinco módulos con prerrequisitos, cuestionarios y progreso local | Conectar `training/ask`, sesiones y progreso persistente autorizado |
| Asistente y fuentes | Historial, citas/versiones y estados de fallo simulados | Respuestas del Learning Core, citas reales y controles de memoria |
| Editor y consejo | Monaco, exploración y archivos locales; jueces simulados | `reviews/scan`, `reviews/council`, trazas verificables y permiso de análisis |
| Reporte | Decisión humana, exportación JSON e impresión PDF | Persistencia, estados de hipótesis vs validación, firma/auditoría |
| Biblioteca | TXT/Markdown, filtros, publicación y archivo locales | Ingesta de PDF/Word, virus scan, ACL y recuperación autorizada |
| Administración | Usuarios, invitaciones, rutas, políticas, proveedores simulados | OIDC, RBAC/ABAC, API real, cuotas y auditabilidad |

## B. Diseño para dos cores independientes

**Learning Core** será un canal propio orientado a empleado: objetivos de aprendizaje, materiales autorizados, secuencia de pasos, lecciones citadas, explicación adaptativa, evaluación breve y estado de sesión visible. Si el usuario pide auditar un proyecto, la interfaz debe solicitar confirmación y mostrar una **transferencia visible** hacia Code Core; no debe copiar el chat entero.

**Code Core** será un workspace técnico con contexto de archivo/proyecto, foco declarado, paso de auditoría de seguridad/calidad, evidencias por línea, estados de ejecución/omisiones, síntesis y verificación humana. El diseño debe distinguir `hipótesis del modelo`, `coincidencia estática`, `requiere comprobación`, `revisado por humano`. No debe sugerir que una ausencia de hallazgos demuestra seguridad.

## C. Integración progresiva sin reescribir el diseño

1. Extraer `src/App.tsx` en módulos reutilizables por pantalla y `src/styles.css` en tokens/componentes sin cambiar la experiencia aprobada.
2. Crear `src/lib/api.ts` y servicios tipados que consulten los endpoints FastAPI desde un adaptador único; la estructura original está obsoleta porque `App.tsx` fue reemplazado por el prototipo de la compañera.
3. En todas las pantallas añadir estados auténticos `loading`, `empty`, `error`, `quota_limited`, `provider_unavailable`, `needs_confirmation` y `not_configured`.
4. Sustituir roles de frontend por identidad real proporcionada por el backend antes de permitir lecturas de empresa o documentos.
5. Separar salida del LLM, evidencia de escáner, política de empresa y decisión humana en la UI; conservar trazabilidad por `trace_id`.
6. Mantener Monaco cargado de forma diferida (ya es un componente aparte), optimizar bundles grandes y probar lector de pantalla, teclado, contraste y móviles.

## D. Paletas y fidelidad visual

Mantener como identidad compartida la estructura `#1A1A44`, `#37406E`, el zafiro `#405FFA`, cian `#09BBC8`, claro `#D9FCED` y complementos fríos de las referencias. La organización podrá configurar el nombre, logotipo, contenidos y permisos, **pero no es obligatorio modificar la identidad de marca global**. Evitar rediseñar componentes sin una necesidad funcional comprobada.

**Estado técnico detallado:** [`NODICA_Estado_Implementacion_ES.md`](NODICA_Estado_Implementacion_ES.md).
