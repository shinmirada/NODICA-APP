> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

# NÓDICA · Integración controlada de ramas y endurecimiento (v1.5)

**Corte:** 2026-12-02 · **Estatus:** paquete local integrado, sin commit ni modificación de GitHub.

## Procedencia y regla de conservación

- **Base recibida:** `recuerdo zip donde quedamos .zip`, contiene backend de fase 04, documentación bilingüe y **solo la plantilla inicial del frontend**.
- **Aportación de agentes:** `NODICA-APP.zip`, clon de `feature/agents` (commit reportado `dc224bd`); agrega JWT/RBAC, gateway de modelos, búsqueda léxica, pruebas y worker de demostración. En su frontend también estaba la plantilla original.
- **Frontend avanzado:** reconstruido desde la entrega previa del equipo visual, `hackathontos.zip`, sin transferir `node_modules` ni `dist`.
- Se conservaron Dockerfile, `.dockerignore`, `docs/`, contratos y esquemas del monorepo. El código nuevo del compañero se incorporó a `services/api/` y archivos relacionados; no se copiaron carpetas `.git`.

## Fase 1 — Depuración y fusión

Se excluyeron las dependencias `.venv`, `node_modules`, `dist`, cachés, artefactos de Python y `.git` del ZIP final. El frontend avanzado se conserva con `src/App.tsx`, `src/Editor.tsx`, `src/data.ts`, `src/styles.css` y `package-lock.json`. Ninguna clave de proveedor se incorpora a este paquete.

## Fase 2 — Problemas corregidos y comprobados

1. **Egreso de PII:** `providers/gateway.py` rechaza patrones detectables de información sensible en cualquier mensaje antes de crear una petición externa. Los análisis de código también bloquean el egreso si contienen PII; Learning Core no almacena preguntas con patrones de credenciales o correo.
2. **Concurrencia de trabajos:** `IdempotentJobConsumer` reserva `job_id` atómicamente antes del primer `await`; entregas simultáneas no ejecutan dos veces el handler **dentro del mismo proceso**. Si el trabajo ya se procesa, retorna una decisión de reintento controlada.
3. **Políticas corporativas:** los prompts de seguridad/calidad/Core y capacitación ya no incluyen automáticamente las reglas de la empresa de demostración para usuarios JWT de otra empresa. Las políticas de empresas reales requieren aún una fuente confiable y aprobada.
4. **JWT y arranque:** se rechazan tokens demasiado grandes; en modo `production` la configuración falla antes de iniciar si se habilita el token demo o faltan secreto sólido, issuer o audience. Este control no sustituye OIDC/JWKS.
5. **Documentos:** se rechazan de manera heurística documentos con correos o secretos evidentes, se bloquean versiones repetidas y se limita la capacidad del índice de demostración.

## Fase 3 — Capacidad adicional implementada

Se añadió la **API de laboratorio de conocimiento sintético** en `app/routes/knowledge.py`. Está apagada por defecto; solamente se puede activar en `development/test`, requiere JWT HS256 de prueba y permisos (`admin` para escribir/retirar, `knowledge:read` para buscar). El servidor determina `org_id`; no se acepta en las solicitudes. Esta API guarda documentos **solo en memoria** y usa recuperación **léxica**, no embeddings ni vector DB. `NODICA_ENABLE_DEMO_KNOWLEDGE_API=false` por defecto.

## Pruebas y evidencias

- Base del compañero (sin modificaciones): **67 pruebas aprobadas**.
- Base integrada con correcciones y endpoint de laboratorio: ver resultado actualizado de `pytest` en el informe de QA del paquete. Las pruebas nuevas reproducen las fugas de PII, duplicados concurrentes, aislamiento de reglas empresariales, JWT de tamaño excesivo, API deshabilitada y permisos multiempresa.
- Se verificó compilación/sintaxis Python y generación de esquema OpenAPI, sin arrancar servicios externos.
- **Frontend:** código avanzado preservado byte a byte respecto a la entrega original (excepto configuración Docker que se mantiene del monorepo). La compilación del frontend deberá repetirse con `npm ci && npm run build` en Windows o CI, porque el entorno de QA no resolvió dependencias npm.

## Limitaciones que impiden producción

- El filtrado de PII y prompt injection es **heurístico**; no protege todas las formas de dato sensible, encoding, prompts adversariales, HTML/PDF o ataques indirectos.
- JWT simétrico no equivale a SSO OIDC/JWKS ni a gestión de ciclo de vida, revocación o múltiples dominios.
- El almacenamiento documental y las sesiones son efímeros; no hay encriptación/persistencia multitenant de producción.
- El worker no dispone de idempotencia transaccional duradera ni recibe mensajes reales de RabbitMQ. El gateway solo está documentado.
- No se verificaron modelos externos, límites monetarios reales ni control de datos contractuales para un proveedor.
- El frontend sigue simulando las operaciones, pendiente de autenticación e integración HTTP.

## Cómo importar con seguridad a Git

1. Mantén respaldos de la copia local y comprueba `git status` limpio; **no descomprimas el ZIP integrado directamente en `main`**.
2. Crea una rama nueva desde un clon con código ya integrado, preferiblemente `integration/nodica-v1.5`; conserva `main`, `feature/frontend`, `feature/backend` y `feature/agents` para comparación.
3. Descomprime el ZIP fuera del repositorio y copia su **contenido interno** sobre la raíz de la nueva rama. **Antes de copiar `apps/web`, guarda un respaldo externo y sustituye la carpeta web completa**, para no dejar carpetas `src/app`, `src/features` u otros módulos del esqueleto que ya no pertenecen al frontend avanzado. Las demás carpetas pueden fusionarse. No arrastres `node_modules/`, `.venv`, `.git` ni secretos locales.
4. Valida `git status --short`, `git diff --check`, `pytest` y `npm run build` antes de hacer commit. Revisa que el frontend avanzado se encuentre en `apps/web/src/App.tsx` y `Editor.tsx`.
5. Abre un PR de la rama de integración y revisa tanto las adiciones como las eliminaciones; nunca uses `git reset --hard` sin copia.

**Aclaración:** no se debe asumir compatibilidad de producción ni protección total contra prompt injection por pasar estas pruebas. Revisión humana y controles externos siguen siendo obligatorios.
