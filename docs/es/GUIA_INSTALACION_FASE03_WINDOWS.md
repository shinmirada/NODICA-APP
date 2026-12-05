> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

# NÓDICA — Instalación de la fase 03 en Windows (Git CMD y PowerShell)

> El ZIP contiene rutas relativas al monorepo. **No** descomprimas sus archivos dentro de `services/api/`; hazlo **en la raíz** del repositorio, estando en `feature/backend`. La interfaz frontend no se modifica.

## 1. Antes de copiar

Abre Git CMD en la carpeta `NODICA-APP`:

```cmd
git status
git switch feature/backend
git branch --show-current
```

La salida debe indicar `feature/backend` y el directorio de trabajo sin cambios. Si existen cambios locales, haz copia de seguridad y revísalos antes de reemplazar archivos.

Descomprime el ZIP en Descargas y copia las carpetas `services`, `packages` y `docs` a la **raíz** de `NODICA-APP` fusionándolas con las existentes. Se reemplazan los archivos coincidentes del backend, no se eliminan `apps/web`, `main` ni el frontend de tu compañera.

## 2. Instalar Python (Git CMD)

Desde la raíz del repo:

```cmd
cd services\api
py -3.12 -m venv .venv
.venv\Scripts\activate
python -m pip install -e ".[dev]"
python -m pytest -q
```

Si Python 3.12 no está registrado en el launcher, comprueba `py -0p` y usa tu versión instalada 3.12+.

> Esperado en este paquete: 34 pruebas. Las pruebas usan respuestas falsas de proveedores, por lo que no consumen tokens ni dinero.

## 3. Probar sin modelos externos

Aún en **Git CMD**:

```cmd
set NODICA_DEMO_TOKEN=CAMBIA_ESTE_TEXTO_POR_TU_TOKEN_LARGO
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

El token debe ser privado y diferente del ejemplo. Abre http://127.0.0.1:8000/docs y pulsa **Authorize**, pega el token en el esquema de `X-Nodica-Demo-Token`.

- `GET /api/v1/agents/status`: muestra `static_scanner=true`, `external_llm_enabled=false`.
- `POST /api/v1/assistant/ask`: envía `{ "question": "Como solicito permisos al iniciar?" }`. Debe devolver respuesta basada en fuentes ficticias, sin LLM.
- `POST /api/v1/reviews/scan`: introduce:

```json
{
  "files": [
    {"path": "src/demo.py", "content": "user_input = input()\nresult = eval(user_input)"}
  ],
  "focus": "full"
}
```

Verifica archivo, línea, regla y estado `human_review_required`. No se ejecuta el código recibido.

- `POST /api/v1/reviews/council` con el mismo JSON: debe marcar los modelos como `skipped`, mostrando que las APIs todavía no están habilitadas. Cuando actives proveedores con datos sintéticos, `focus=security` solo invoca el auditor de seguridad; `focus=quality` solo el de calidad; `focus=full` solicita ambos. Cada auditor usa un contexto independiente por llamada.

## 4. Probar modelos reales más adelante

**Opcional y bajo responsabilidad del operador**, exclusivamente con código sintético: configurar los valores `NODICA_*` especificados en `services/api/.env.example` y revisar cuotas y términos del proveedor. Solo entonces activar `NODICA_ALLOW_EXTERNAL_LLM=true`, reiniciar la API y especificar ambos flags `allow_external` y `synthetic_data_confirmed` en cada llamada. Este paquete no demuestra que los proveedores hayan sido probados con credenciales reales.

## 5. Preparar el commit después de las pruebas

Cierra la API (Ctrl+C), vuelve a la raíz del repositorio y revisa:

```cmd
cd ..\..
git status --short
git add -A services/api packages/contracts docs/es/FASE_03_BACKEND_AGENTES.md docs/es/GUIA_INSTALACION_FASE03_WINDOWS.md docs/en/PHASE_03_AGENT_BACKEND.md
git diff --cached --check
git diff --cached --stat
```

No hagas commit si ves claves de API, `.env`, `.venv`, `__pycache__`, archivos externos o cambios en `apps/web/`. Cuando la revisión esté correcta:

```cmd
git commit -m "feat(backend): add NODICA bounded agent foundation"
git push origin feature/backend
```

El `push` solo actualiza la rama `feature/backend`; la integración hacia `main` debería hacerse después mediante pull request y revisión del equipo.
