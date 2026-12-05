> **DOCUMENTO HISTÓRICO — NO REPRESENTA EL ESTADO VIGENTE DEL MVP (5 de diciembre de 2026).** Registra una fase anterior o una propuesta. Consulta el [estado verificado del MVP](ESTADO_ACTUAL_MVP.md) para conocer las funciones integradas. Los planes y pasos de importación antiguos no acreditan servicios empresariales implementados.

# Guía de continuidad para el segundo desarrollador

Esta guía mantiene separados **lo implementado** y **lo asignado al compañero**.

Lectura obligatoria en orden:
1. `README_FASE04.md` (raíz del repositorio): instalación y alcance.
2. `services/api/README.md`: rutas, modelos, pruebas y advertencias.
3. `docs/es/FASE_04_CORE_CAPACITACION_Y_MICROSERVICIOS.md`: arquitectura y responsabilidades.
4. `docs/es/NODICA_Fase04_Guia_Continuidad_Backend.docx`: guía Word paso a paso, criterios de aceptación y matriz de riesgos.

**Su responsabilidad principal es hardening y conectores**, no reescribir la orquestación ni apropiarse del Core de Capacitación. No trabajar con datos reales hasta que identidad, ACL y controles de egreso estén verificados. Toda intervención va en `feature/backend` o ramas temporales desde esta, con PR y pruebas.
