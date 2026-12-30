Feature: [Nombre de la Feature]

> **Ruta del spec:** `docs/features/<feature-name>/spec.md` (carpeta en kebab-case; nombre de la feature en roadmap en camelCase, ej. `<featureName>`).
> **Contexto Base:** Leer `docs/AGENTS.md`, `docs/product.md` y `docs/stack.md` antes de iniciar. El estado de la feature se gestiona en `docs/roadmap.md`.
> **Nota de plantilla:** los valores entre `[...]` son ejemplos orientativos; adáptalos al proyecto y a la feature. La plantilla es agnóstica y reproducible.

----------

Fase 1: Alcance Global y División en Slices (`@orchestrator`)

_Instrucción: Define el alcance mínimo viable de la feature completa y divídela en Vertical Slices (flujos end-to-end pequeños: Backend + Frontend + Tests). Detente aquí para validación humana antes de ejecutar; esa validación la gestiona `@orchestrator` y los subagentes no hablan con la persona._

1.1 Definición y Alcance

-   **Tipo de feature:** [CRUD | Infraestructura/Scaffold | Integración | Otro]
-   **Objetivo:** [Qué problema resuelve esta feature y qué valor aporta al usuario]
-   **Fuera de alcance (No hacer):** [Qué cosas NO se construirán en esta iteración para evitar sobreingeniería]
-   **Registro en roadmap:** [Al documentar la spec, añadir la feature en `docs/roadmap.md` con estado `[~]` y enlace a `docs/features/<feature-name>/spec.md`]

1.2 Requisitos Previos y Modelo de Datos Global

-   **Enablers / Dependencias:** [Ej. `enabler-db`, `enabler-auth`, variables de entorno]
-   **Datos, migraciones y contratos API:** [Tablas, campos, relaciones, seed, migraciones, esquemas de validación y endpoints con request/response y códigos HTTP. Si no aplica, indicar "Sin cambios"]
-   **Impacto hacia adelante:** [Features o contratos futuros que dependen o se benefician de este cambio. Si no aplica, indicar "Ninguno"]
-   **Archivos y zonas afectadas:** [Rutas o módulos permitidos por backend/frontend; indicar zonas prohibidas si aplica]
-   **Comandos de verificación específicos:** [Solo los propios de la feature, p. ej. migración o seed; el DoD general está en `AGENTS.md §5`]

1.3 Criterios de Aceptación Globales

-   [ ] [Criterio funcional principal 1]
-   [ ] [Criterio funcional principal 2]
-   [ ] [Manejo de errores y casos borde esperados]

1.4 Mapa de Vertical Slices (Orden de Ejecución)

_Instrucción: Los slices de ejemplo son orientativos; adáptalos al tipo de feature. Las features de Infraestructura/Scaffold pueden tener 1 o 2 slices sin CRUD._

1.  **Slice 1:** [Ej. Crear registro (`POST /recurso`) + Validación + Formulario UI]
2.  **Slice 2:** [Ej. Listar/Filtrar registros (`GET /recurso`) + Tabla/Vista UI]
3.  **Slice 3:** [Ej. Actualizar/Eliminar (`PATCH/DELETE /recurso/:id`) + Acciones UI]

----------

Fase 2: Ejecución Iterativa por Slice

_Instrucción: Completar UN slice de principio a fin (Implementación -> Tests -> Revisión -> Checkpoint Manual) antes de iniciar el siguiente, siguiendo el protocolo de `AGENTS.md §6` y las skills aplicables. Los ítems que no apliquen deben marcarse como "N/A" con motivo. Si surge una restricción técnica no prevista o un agente se bloquea, DETENERSE, anotar en la Sección 4 (Bitácora de Desvíos) y consultar._

Slice 1: [Nombre del Slice 1]

-   **Zona y archivos del slice:**
    -   Permitidos: [Rutas o módulos que puede tocar este slice]
    -   Prohibidos: [Rutas o módulos fuera de alcance]
-   **Implementación (`@implementer`):** Skills aplicables del set `.opencode/skills/`: [p. ej. `db-migration`, `monkflow-backend-endpoint`, `monkflow-frontend-feature`; indicar las que correspondan].
-   **Tests (`@tester`):** Skills `backend-tests` / `frontend-tests` según la zona; build y tests del slice en verde.
-   **Revisión (`@reviewer`):** Aplicar `owasp-review` y criterios de calidad del stack; registrar veredicto (`aprobado | aprobado con menores | cambios requeridos`) y hallazgos graves/menores.
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [ ] Probado en entorno local.
    -   [ ] **Deltas post-prueba aplicados:** [Ninguno / Listar ajustes menores solicitados]

_(Duplicar el bloque de Slice según el mapa de la Sección 1.4)_

----------

Fase 3: Integración y Cierre de Feature (`@reviewer` & `Desarrollador`)

_Instrucción: Ejecutar solo cuando todos los slices estén marcados como completados._

-   [ ] **Prueba de Integración Manual (Desarrollador):** Recorrido E2E manual en entorno local, a criterio del desarrollador, revisando el flujo completo entre todos los slices en conjunto. No requiere framework de E2E automatizado.
-   [ ] **Auditoría Final (`@reviewer`):** Sin código muerto, contratos sincronizados entre backend/frontend y sin regresiones de seguridad.
-   [ ] **Auditoría de Seguridad:** Ejecutar `owasp-review` sobre la feature y registrar veredicto y `N/A justificados`.
-   [ ] **Definition of Done:** Cumplir el checklist de `AGENTS.md §5` y los comandos específicos de la Sección 1.2.
    -   [ ] `docs/roadmap.md` actualizado con el estado final de la feature.
    -   [ ] Spec sincronizado y Bitácora de Desvíos (Sección 4) actualizada.
-   [ ] **Gestión de Git (Desarrollador):** El manejo de Git (commits, ramas, push) corresponde exclusivamente al desarrollador; los agentes no hacen commits ni push.

----------

4. Bitácora de Desvíos (Registro Vivo)

_Instrucción: Registrar en 1-2 líneas cualquier cambio respecto a la Fase 1 descubierto durante la implementación o las pruebas manuales para mantener la spec fiel al código. Al corregir el spec, marca el texto modificado con un asterisco (`*`) que enlace a la entrada correspondiente de esta bitácora (glosario de desvíos)._

-   **[Slice / Fecha] (`*`):** [Qué cambió respecto al plan original y por qué].
