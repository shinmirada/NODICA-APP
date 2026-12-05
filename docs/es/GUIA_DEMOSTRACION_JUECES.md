# NÓDICA — Guía de demostración para jueces

> **Funciones y limitaciones verificadas:** [estado actual del MVP](ESTADO_ACTUAL_MVP.md). El repositorio público contiene código y documentación, no una aplicación web desplegada permanentemente.


**Evento:** SLAY HACKS 2026
**Idioma recomendado para jurados internacionales:** inglés (`EN`)
**Alcance:** MVP de hackathon con **datos ficticios**, no servicio de producción.

## Objetivo

NÓDICA combina la capacitación de empleados (**Learning Core**) con la revisión técnica asistida por IA (**Code Core**), mediante auditores con roles separados y una decisión humana final.

## Inicio

Consulta [README.es.md](../../README.es.md) para los comandos CMD. Deben estar activos **FastAPI (`127.0.0.1:8000`) y Vite (`127.0.0.1:5173`)**, ambos con el **mismo token local privado**. Las pruebas y el análisis estático no requieren API keys.

Para usar modelos externos en una sesión de prueba, configura credenciales **solo en el backend**, habilita su uso y marca las casillas de consentimiento con datos **100 % sintéticos autorizados**. Nunca muestres claves en videos ni capturas.

## Recorrido sugerido (aprox. tres minutos)

1. **Inicio (0:00–0:20):** mostrar el panel principal y las entradas de capacitación y asistente.
2. **Mi aprendizaje (0:20–0:40):** mostrar la ruta de cinco módulos y el progreso guardado en el navegador.
3. **Asistente IA (0:40–1:25):** seleccionar idioma `EN`, crear nueva conversación, preguntar sobre permisos mínimos con la consulta recomendada, mostrar respuesta y citas. Si se solicita IA externa, comprobar consentimiento y configuración.
4. **Revisión de código (1:25–2:10):** analizar el proyecto sintético `metrics`, enseñar el hallazgo y los reportes de Seguridad, Calidad y Principal si están disponibles.
5. **Reporte técnico (2:10–2:40):** enseñar la evidencia, la decisión humana y las opciones de exportación.
6. **Administración → Servicios de IA (2:40–3:00):** mostrar el estado de los cuatro roles; aclarar que «configurado» no significa garantía de disponibilidad.

## Preguntas de prueba recomendadas

**En inglés (seleccionar `EN`):**

> How should a new Horizon Labs employee request minimum access permissions?

**En español (seleccionar `ES`):**

> ¿Cómo solicito permisos para un nuevo empleado?

Estas consultas coincidieron con flujos de prueba observados en la integración. **No son las únicas preguntas permitidas ni respuestas memorizadas.** El asistente recupera fuentes sintéticas de incorporación, seguridad del desarrollo y privacidad. Otras consultas pueden obtener una respuesta basada en referencias o una **abstención** si el material autorizado es insuficiente. El idioma de los títulos originales de las fuentes puede seguir siendo español.

**Temas alternativos no garantizados:** principio de menor privilegio; cuidado de credenciales; evidencias y aprobación humana en una revisión técnica; incorporación de un nuevo empleado. No prometas que cualquier tema empresarial tiene respuesta.

## Revisión de código

En el proyecto de ejemplo `metrics`, el archivo `src/utils/metrics.ts` contiene una función `average` que suma valores y devuelve `total / values.length`. Si la lista está vacía, existe un posible caso límite. El análisis estático lo muestra como **hallazgo por verificar**, sin ejecutar código.

Con consentimiento y proveedores configurados, Code Core solicita opiniones independientes a auditores de **Seguridad** y **Calidad** y el agente **Principal** las sintetiza. El informe no es una vulnerabilidad confirmada automáticamente. La revisión humana guarda localmente la decisión y su motivo.

## Qué comprobar si algo no responde

| Situación | Comprobación |
| --- | --- |
| La IA se abstiene | ¿La pregunta tiene apoyo en documentos autorizados? Prueba un tema del corpus sintético |
| Respuesta basada en fuentes y no en LLM | ¿Están habilitados el modelo, la clave, la cuota y el consentimiento? Revisa el backend |
| Code Core usa solo reglas estáticas | Es válido sin proveedor; para el consejo externo se necesitan claves y autorización |
| Error de conexión | Inicia FastAPI; comprueba token local y proxy de Vite |
| Estado «Configurado» en Administración | No garantiza que la API externa esté operativa o tenga cuota disponible |

## Transparencia del MVP

Las respuestas del asistente, la revisión estática y el estado de agentes vienen de **FastAPI**. En cambio, el avance educativo, la biblioteca editable de Documentos, las personas/roles visuales, determinadas políticas y las decisiones de revisión permanecen **en el navegador**. Publicar un documento allí **no modifica automáticamente** los documentos fuente que Learning Core recupera.

No afirmes que NÓDICA ofrece RAG semántico completo, ejecución de código, administración empresarial persistente, auditoría reglamentaria o autenticación corporativa real. El sistema fue probado con información ficticia y debe ser evaluado como prototipo funcional.
