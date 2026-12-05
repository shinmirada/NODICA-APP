# Importación segura del ZIP integrado (Git CMD · Windows)

Este ZIP es una **copia completa de código**, no una rama ni un commit. No extraer directamente encima de `main`.

1. Descomprime el ZIP en Descargas: debe quedar una carpeta `NODICA-APP` con `apps`, `services`, `docs`, etc. No crees una carpeta anidada `NODICA-APP/NODICA-APP`.
2. En tu clon normal ejecuta `git status --short` y confirma directorio limpio. Si muestra modificaciones, no continúes.
3. Desde la raíz del clon: `git fetch origin`, `git switch feature/backend`, `git pull --ff-only origin feature/backend` y `git switch -c integration/nodica-v1.5`. **No hagas estas operaciones sobre `main`.**
4. Copia `apps/web` del clon a un respaldo **fuera del repositorio**. Retira la antigua carpeta `apps/web` solo dentro de la nueva rama `integration/nodica-v1.5`; el ZIP trae la versión avanzada completa. Después coloca `apps/web` del ZIP en su lugar. **No basta combinar su carpeta `src`**, porque dejaría el esqueleto antiguo junto al nuevo.
5. Copia de la carpeta descomprimida las demás carpetas y archivos a la raíz del clon, fusionando carpetas y reemplazando archivos homónimos. No copies `.git` (no está incluido).
6. `git status --short` y `git diff --check`; confirma `apps/web/src/App.tsx`, `Editor.tsx`, `data.ts` y `package-lock.json`.
7. Backend: entra a `services/api`, crea `.venv` con Python 3.12, instala `.[dev]` y ejecuta `pytest -q`. Web: entra a `apps/web` y ejecuta `npm ci`, `npm run build`. Sin esas comprobaciones **no publiques**.
8. Revisa el diff antes de `git add -A`, después `git diff --cached --check` y `git diff --cached --stat`. Haz commit solo si las pruebas pasan, y abre PR. No hagas merge directo a `main`.

No se debe borrar una rama o usar `git reset --hard` para efectuar esta integración. La base actual del usuario y las dos entregas permanecen recuperables desde sus fuentes originales.
