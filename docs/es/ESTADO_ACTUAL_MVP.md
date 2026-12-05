# NÓDICA — Estado verificado del MVP (5 de diciembre de 2026)

**Objetivo:** descripción vigente y pública del prototipo para SLAY HACKS 2026. Se basa en el commit integrado [`f7aaf65`](https://github.com/shinmirada/NODICA-APP/commit/f7aaf65aeddcc0ecaa53f950ea06b29f8639a44a) de `integration/nodica-v1.5`, contrastado con el ZIP del proyecto y con los resultados locales de pruebas comunicados por el equipo. **No equivale a un despliegue productivo ni a una certificación de seguridad.**

[English](../en/CURRENT_MVP_STATUS.md) · [README principal en español](../../README.es.md) · [Guía para jueces](GUIA_DEMOSTRACION_JUECES.md)

## Funcionalidad realmente integrada

| Área | Función del MVP | Límite que debe explicarse |
| --- | --- | --- |
| Interfaz web | React, TypeScript, Vite y Monaco; inicio, cinco módulos de capacitación, asistente, editor/revisión de código, reporte, documentos y administración | Progreso, biblioteca editable, roles/personas visuales y decisiones se guardan principalmente **en el navegador**, sin persistencia empresarial |
| Learning Core | `POST /api/v1/training/ask` en FastAPI, sesiones temporales, citas de fuentes ficticias, LLM externo opcional y respuestas en ES/EN | Solo tres documentos sintéticos en el servidor; búsqueda léxica bilingüe, **no** RAG vectorial/semántico. Sin fuentes, puede abstenerse **sin consultar al LLM** |
| Code Core | `POST /api/v1/reviews/council`, análisis de patrones estáticos, evidencia de archivo/línea, auditores independientes de Seguridad y Calidad y síntesis del agente Principal cuando hay autorización | No ejecuta código, no despliega cambios ni confirma errores automáticamente; toda observación exige criterio humano |
| Estado de agentes | `GET /api/v1/agents/status` presenta configuración de roles y capacidades reportadas por el backend | «Configurado» no garantiza conectividad ni cuota del proveedor; las claves no se muestran |
| Identidad/ámbito | Token local de demostración, bases de JWT y alcance organizacional para rutas de laboratorio | No hay SSO/OIDC empresarial, aislamiento multitenant productivo, auditoría duradera ni ingesta documental corporativa aprobada |
| Infraestructura | Contratos tipados de mensajería y prototipo de worker en un proceso | Sin consumidor RabbitMQ productivo ni garantía duradera de ejecución exactamente una vez |

Los cuatro **roles** son Capacitación/Training, Principal, Seguridad y Calidad. Learning Core mantiene su contexto separado de Code Core. Las credenciales de cada proveedor se configuran solamente en el **backend**. Para enviar información sintética a IA externa se requieren habilitación y consentimiento explícito; Groq es un proveedor opcional implementado, no un despliegue permanente.

## Fuentes autorizadas y preguntas para jueces

El archivo [`demo.json`](../../services/api/app/company_context/demo.json) define tres referencias ficticias: `demo-onboarding-1` (bienvenida y permisos mínimos), `demo-security-1` (revisión de código, evidencia y aprobación humana) y `demo-privacy-1` (privacidad, datos sensibles y privilegio mínimo). Originalmente están redactadas en español. La recuperación léxica bilingüe del MVP ayuda a encontrar esas fuentes con consultas EN/ES.

Pregunta recomendada en inglés, con interfaz `EN`:

> How should a new Horizon Labs employee request minimum access permissions?

Pregunta recomendada en español, con interfaz `ES`:

> ¿Cómo solicito permisos para un nuevo empleado?

Para revisión de código, usa el ejemplo sintético `metrics` de la interfaz (`src/utils/metrics.ts`). La expresión `return total / values.length` permite demostrar un posible caso límite cuando el arreglo está vacío. El reporte es orientativo y la decisión requiere validación humana.

Los ejemplos **no son las únicas preguntas permitidas** ni garantizan respuestas textuales idénticas. Una consulta no cubierta por fuentes empresariales aprobadas puede recibir una abstención correcta. Publicar un documento en la biblioteca local del navegador **no actualiza automáticamente** el corpus de Learning Core.

## Reproducir en Windows CMD

Desde la raíz del repositorio, en la terminal A:

```cmd
cd services\api
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -e ".[dev]"
set "NODICA_ALLOW_EXTERNAL_LLM=false"
set "NODICA_DEMO_TOKEN=TOKEN_DEMO_PRIVADO"
.venv\Scripts\python.exe -m pytest -q
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

En una segunda terminal B, comenzando nuevamente en la raíz:

```cmd
cd apps\web
set "NODICA_DEMO_TOKEN=EL_MISMO_TOKEN_PRIVADO"
npm ci
npm run build
npm run dev
```

Abre <http://127.0.0.1:5173>. Vite reenvía las llamadas `/api` a FastAPI y añade el token de demostración en el **servidor de desarrollo**, no en el bundle del navegador. Nunca publiques claves reales. Para activar IA externa, configura el proveedor de cada rol en el proceso FastAPI, reinicia con `NODICA_ALLOW_EXTERNAL_LLM=true` y marca el consentimiento de datos enteramente ficticios. El script de Groq incluido configura **tres** agentes del consejo, pero no la clave de Capacitación.

**Validación local comunicada:** **125 pruebas de backend aprobadas**, compilación TypeScript/Vite exitosa y respuestas de Learning Core en inglés y español, el 5 de diciembre de 2026. El workflow CI se ejecuta para pull requests a `main`; es necesario comprobar que esté verde antes de fusionar. Las pruebas locales no certifican el sistema para producción.

## Entrega, ramas y limitaciones

- Este MVP se integró originalmente en `integration/nodica-v1.5`. La sincronización con la rama principal `main` debe comprobarse en el historial de Git y el pull request. No fusiones directamente las ramas antiguas `feature/frontend`, `feature/backend` o `feature/agents` sin comparar antes los commits y el contenido.
- Groq u otros proveedores requieren configuración y cuota disponible; los fallos reales no deben ocultarse con datos inventados.
- Sin RAG semántico maduro, sincronización documental empresarial, SSO/OIDC, DLP integral, persistencia multitenant productiva, consumidor RabbitMQ duradero, ejecución de código ni confirmación automática de vulnerabilidades.
- Solo datos sintéticos autorizados. Los ZIP locales pueden incluir `.env.local`, `.venv`, `node_modules` y compilados; **no son entregables públicos** sin limpieza previa.

## Documentación histórica

Los documentos de arquitectura y diseño Word/Markdown de noviembre (revisión 1.3), las guías de fases 03/04 y las notas de integración del 2 de diciembre (fase 05) se conservan como **historial del proyecto**. Las funciones planificadas que describen no deben presentarse como terminadas. Consulta el [índice español](README.md) o el [índice inglés](../en/README.md). Si hay contradicción, prevalecen esta ficha técnica y el README principal.
