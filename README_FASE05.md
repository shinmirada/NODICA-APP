> **ARCHIVO HISTÓRICO (2 de diciembre de 2026).** Esta fase fue superada por la integración pública posterior. Consultar [estado verificado del MVP](docs/es/ESTADO_ACTUAL_MVP.md) y [versión inglesa](docs/en/CURRENT_MVP_STATUS.md).

# NÓDICA · Entrega de integración fase 05 (v1.5)

Este ZIP es un **árbol de trabajo fusionado**. No contiene `.git`, no representa un commit o pull request y no altera ninguna rama remota.

Lee primero: [README.es.md](README.es.md) y [docs/es/INTEGRACION_FASE05_RESULTADOS.md](docs/es/INTEGRACION_FASE05_RESULTADOS.md). Para un compañero nuevo, utiliza la [guía Word](docs/es/NODICA_Guia_Fusion_Y_Continuidad_v1.5.docx).

**Prioridades:** datos sintéticos, modelos externos OFF, autenticación JWT solo de laboratorio, no copiar secretos.

**Validaciones en el entorno de revisión:** 77 pruebas `pytest` aprobadas; compilación de módulos Python y esquema OpenAPI verificados. El build de React requiere ejecutarse con `npm ci && npm run build` en un entorno que pueda descargar las dependencias; aquí no se logró completar la instalación npm. El frontend avanzado procede de `hackathontos.zip` y se mantiene sin cambios en sus archivos fuente.

Este paquete fusiona código, NO una historia Git. Trabaja en una rama de integración; revisa `git status` antes de copiar y `git diff` después.
