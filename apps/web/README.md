# NÓDICA frontend

Interfaz React y Vite para el MVP. Incluye integración con FastAPI y pantallas de evaluación con datos sintéticos.

## Iniciar

Con Node.js 20.19 o superior, desde apps/web:

```powershell
npm ci
npm run dev
```

Para compilar: `npm run build`. Para revisar la distribución: `npm run preview`.

## Integraciones reales

- Learning Core: POST /api/v1/training/ask, historial de sesión, citas, errores y cancelación. La IA externa requiere consentimiento y configuración del servidor.
- Code Core: POST /api/v1/reviews/council, análisis estático y consejo de agentes cuando corresponde. Conserva hallazgos, evidencias, advertencias y estados reales. No ejecuta código ni pruebas.
- Estado de servicios: GET /api/v1/agents/status, configuración de modelos, proveedor y capacidades informadas por el servidor. Configurado no significa operativo.

Vite redirige /api a http://127.0.0.1:8000 y, si está configurado, adjunta NODICA_DEMO_TOKEN desde el servidor de desarrollo. No incluir credenciales en el código ni en la entrega. Sin backend se puede revisar la interfaz, pero las consultas muestran sus errores reales.

## Estado local y límites

El perfil, organización visual, aprendizaje, biblioteca, invitaciones, decisiones y actividad se guardan en localStorage con prefijo nodica. Las preferencias de respuesta son locales y no se envían al modelo. La biblioteca no se sincroniza con las fuentes del asistente; su reindexación no está disponible. Las invitaciones no envían correos. El selector de roles cambia la vista y no autentica. No se ofrece auditoría corporativa, aislamiento empresarial ni RAG semántico terminado.

Monaco, carga de archivos, exportación JSON, impresión a PDF, Markdown seguro y citas conservan sus flujos. Los hallazgos requieren validación humana. Utilizar únicamente datos sintéticos autorizados al solicitar IA externa.

## Revisión visual

Recorrer Inicio, Mi aprendizaje, Asistente IA, Revisión de código, Reporte técnico, Documentos y todas las pestañas de Administración. Revisar perfil, búsqueda, ayuda, casillas, cuadros de diálogo, teclado y ventanas pequeñas. La integración completa requiere el backend configurado.
