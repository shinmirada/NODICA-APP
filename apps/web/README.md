# NÓDICA frontend

Interfaz navegable basada en la vista previa y en la especificación UI/UX v1.1. Solo frontend: no incluye autenticación, backend, llamadas a modelos ni envío de correos.

## Iniciar

Requiere Node.js 20.19 o superior.

```powershell
npm install
npm run dev
```

Abre la dirección local que imprime Vite. Para generar la distribución:

```powershell
npm run build
npm run preview
```

## Recorridos disponibles

- Inicio contextual con avance del programa y accesos por rol.
- Capacitación con cinco módulos, prerrequisitos y verificación de respuesta.
- Asistente con historial, citas que conservan su versión, abstención, cancelación y escenario de fallo.
- Revisión con Monaco servido localmente, explorador, carga de archivos, fases, evidencia y jueces simulados.
- Reporte con decisión humana, motivo, responsable, exportación JSON e impresión para guardar como PDF.
- Biblioteca con búsqueda, filtros, metadatos, carga de TXT/Markdown, borradores, publicación y archivo.
- Administración con identidad, usuarios, invitaciones locales, asignación de ruta, políticas, proveedores y actividad.
- Invitación de bienvenida que lleva directamente al primer módulo.

## Cómo explorar los estados

El perfil permite cambiar entre Administrador, Colaborador, Desarrollador y Líder técnico. Las restricciones se aplican a la navegación y a las acciones del frontend; no son una barrera de seguridad.

En Administración → Inteligencia empresarial puedes simular tiempo de espera, mantenimiento o cuota agotada. En Administración → Rutas puedes retirar la asignación para ver el estado vacío. En Documentos puedes archivar fuentes o subir archivos de texto locales.

El análisis local solo detecta el patrón del ejemplo `return total / values.length`. No ejecuta pruebas, no revisa repositorios completos ni comprueba seguridad. Las trazas de agentes son sintéticas. Los tiempos del reporte miden la duración de la simulación en el navegador.

## Datos

Los datos de la demo se guardan en localStorage bajo el prefijo `nodica.`. Los archivos cargados permanecen en este navegador. No hay servicios externos, claves ni integración con proveedores. El borrado de datos del sitio en el navegador restablece la demostración.

## Organización

- `src/App.tsx`: pantallas y flujos de la demostración.
- `src/data.ts`: datos sintéticos y contenidos de aprendizaje.
- `src/Editor.tsx`: Monaco y sus workers locales.
- `src/styles.css`: sistema visual, componentes y composición responsive.

La vista previa original en Descargas se conserva intacta. Esta implementación constituye la nueva versión editable del frontend.
