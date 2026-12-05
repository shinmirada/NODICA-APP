> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

# Guía segura de actualización documental · NÓDICA revisión 1.3

**Este ZIP incluye únicamente documentación y reglas de contribución.** No contiene `apps/web/`, código Python ni archivos de dependencias. Si quieres instalar también la fase 04 del backend, utiliza por separado el paquete de fase 04, siguiendo su propio `README_FASE04.md`. La versión documental se puede instalar sin ese backend, pero **no significa que ya esté fusionado**.

## A. Rama correcta y respaldo

Desde **Git CMD** en la carpeta raíz `NODICA-APP`:

```cmd
git status
git switch feature/backend
git branch --show-current
git status --short
```

Debe mostrar `feature/backend` y estar limpio. Si Git advierte modificaciones previas, **detén la copia** y revísalas; no uses `git reset --hard`, `git clean -fd` ni borres carpetas. Para un respaldo opcional fuera del repositorio, copia `docs/`, `README.md`, `README.es.md` y `AGENTS.md` a una carpeta temporal.

## B. Ruta exacta

Extrae el ZIP en Descargas. Copia su **contenido interno**, manteniendo las rutas relativas, a:

`C:\Users\shinm\OneDrive\Escritorio\carpeta de carpetas\NODICA-APP\`

No descomprimas dentro de `docs/` ni dentro de `services/api/`, porque se duplicarían las carpetas. Si Windows pregunta si quieres fusionar `docs`, acepta la **fusión**, no borres `docs`.

## C. Qué reemplazar, qué agregar, qué conservar

**Reemplazar los archivos homónimos** (solo archivos de texto y Word; sin borrar carpetas):

- `README.md`, `README.es.md`, `AGENTS.md` (raíz)
- `docs/es/README.md`
- `docs/es/NODICA_Arquitectura_Tecnica_ES.md` y `.docx`
- `docs/es/NODICA_Sistema_Diseno_UIUX_ES.md` y `.docx`
- `docs/en/README.md`
- `docs/en/NODICA_Technical_Architecture_EN.md` y `.docx`
- `docs/en/NODICA_UIUX_Design_System_EN.md` y `.docx`

**Archivos nuevos para agregar:**

- `docs/es/NODICA_Estado_Implementacion_ES.md`
- `docs/en/NODICA_Implementation_Status_EN.md`
- `docs/es/GUIA_ACTUALIZACION_DOCUMENTAL_ES.md`
- `docs/en/SAFE_DOCUMENTATION_UPDATE_EN.md`
- `docs/es/media/nodica_agentes_fase04_es.png`
- `docs/en/media/nodica_agents_phase04_en.png`

**NO borrar ni reemplazar:** `apps/web/`, `services/api/`, `services/worker/`, `infra/`, `packages/`, `.github/`, `.env.example`, `compose.yaml`, imágenes preexistentes de `docs/*/media/`, las guías específicas `FASE_03_*`, `FASE_04_*` ni la guía Word del compañero. Esos archivos tienen otra finalidad y no están incluidos aquí.

## D. Revisar cambios sin publicarlos

```cmd
git status --short
git diff --check
git diff --stat
```

Solo deberían verse rutas `docs/`, `README.md`, `README.es.md` y `AGENTS.md`. Si aparece `apps/web/` o `services/api/`, revisa antes de continuar. Word (`.docx`) es binario y Git no muestra diferencias de párrafos; abre ambos documentos para comparar.

## E. Commit SOLO cuando estés conforme

```cmd
git add README.md README.es.md AGENTS.md docs/es docs/en
git diff --cached --check
git diff --cached --stat
git commit -m "docs: update NODICA architecture and UX for phase 04"
git push origin feature/backend
```

`git add` anterior **no incluye** `apps/web/` ni `services/api/`. Este push no cambia `main` ni `feature/frontend`. Después abre el PR correspondiente cuando el equipo valide los contratos.

## F. Verificación adicional

- Abre en GitHub los dos `README` de idioma y revisa que los enlaces apunten a los nombres conservados.
- Verifica que la revisión sea **1.3**, con distinción entre frontend publicado en su rama y backend entregado como ZIP.
- No elimines documentos históricos: tienen señalización de fase 03 y son útiles para trazabilidad.
- Si integras el backend por separado, sigue su README, ejecuta las pruebas Python y verifica que las guías de fase 04 sigan presentes.
