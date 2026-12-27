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
-   **Impacto en Datos / Contratos:** [Cambios en tablas, esquemas de validación o tipos compartidos. Si no aplica, indicar "Sin cambios"]
-   **Datos y migraciones:** [Tablas, campos, relaciones, seed y migraciones necesarios. Si no aplica, indicar "Sin cambios"]
-   **Contrato API:** [Endpoints, request/response, códigos HTTP esperados. Si no aplica, indicar "Sin cambios"]
-   **Impacto hacia adelante:** [Features o contratos futuros que dependen o se benefician de este cambio. Si no aplica, indicar "Ninguno"]
-   **Archivos y zonas afectadas:** [Rutas o módulos permitidos por backend/frontend; indicar zonas prohibidas si aplica]
-   **Comandos de verificación:** [Comandos de build, test, migración o seed relevantes para la feature]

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

_Instrucción: Completar UN slice de principio a fin (Implementación -> Tests -> Revisión -> Checkpoint Manual) antes de iniciar el siguiente. Los ítems que no apliquen al slice deben marcarse como "N/A" con motivo. Cada agente devuelve su informe estándar compacto (archivos tocados, comandos ejecutados, resumen de tests y dudas abiertas). Si surge una restricción técnica no prevista o un agente se bloquea, DETENERSE, anotar en la Sección 5 (Bitácora de Desvíos) y consultar._

Slice 1: [Nombre del Slice 1]

-   **Zona y archivos del slice:**
    -   Permitidos: [Rutas o módulos que puede tocar este slice]
    -   Prohibidos: [Rutas o módulos fuera de alcance]
-   **Implementación (`@implementer`):**
    -   [ ] Contrato / Esquema de validación (si aplica, ej. Zod) — _skill opcional: `<nombre-skill>`_
    -   [ ] Lógica de negocio, acceso a datos y endpoint (si aplica) — _skill opcional: `<nombre-skill>`_
    -   [ ] Conexión en Frontend y estados de carga/error (si aplica) — _skill opcional: `<nombre-skill>`_
-   **Tests (`@tester`):**
    -   [ ] Escribe y ejecuta los tests del slice sin modificar código de producción.
    -   [ ] **Evidencia de Tests:** Build limpio y tests del slice pasando.
-   **Revisión (`@reviewer`):**
    -   [ ] Revisa con ojos frescos usando solo objetivo, lista de archivos y resultado de tests (sin el razonamiento del implementer); clasifica hallazgos como graves o menores.
    -   [ ] **Check Calidad + OWASP:** Validación en frontera, autorización/permisos (si aplica; indicar "N/A" justificado cuando no exista auth en el alcance) y manejo explícito de errores en el `git diff` del slice.
    -   [ ] **Veredicto:** aprobado | aprobado con menores | cambios requeridos. Solo los hallazgos graves vuelven al `@implementer` (máximo dos vueltas).
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [ ] Probado en entorno local.
    -   [ ] **Deltas post-prueba aplicados:** [Ninguno / Listar ajustes menores solicitados]

----------

Slice 2: [Nombre del Slice 2]

-   **Zona y archivos del slice:**
    -   Permitidos: [Rutas o módulos que puede tocar este slice]
    -   Prohibidos: [Rutas o módulos fuera de alcance]
-   **Implementación (`@implementer`):**
    -   [ ] Contrato / Esquema de validación (si aplica) — _skill opcional: `<nombre-skill>`_
    -   [ ] Lógica de negocio, acceso a datos y endpoint (si aplica) — _skill opcional: `<nombre-skill>`_
    -   [ ] Conexión en Frontend y estados de carga/error (si aplica) — _skill opcional: `<nombre-skill>`_
-   **Tests (`@tester`):**
    -   [ ] Escribe y ejecuta los tests del slice sin modificar código de producción.
    -   [ ] **Evidencia de Tests:** Build limpio y tests del slice pasando.
-   **Revisión (`@reviewer`):**
    -   [ ] Revisa con ojos frescos usando solo objetivo, lista de archivos y resultado de tests (sin el razonamiento del implementer); clasifica hallazgos como graves o menores.
    -   [ ] **Check Calidad + OWASP:** Validación en frontera, autorización/permisos (si aplica; indicar "N/A" justificado cuando no exista auth en el alcance) y manejo explícito de errores en el `git diff` del slice.
    -   [ ] **Veredicto:** aprobado | aprobado con menores | cambios requeridos. Solo los hallazgos graves vuelven al `@implementer` (máximo dos vueltas).
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [ ] Probado en entorno local.
    -   [ ] **Deltas post-prueba aplicados:** [Ninguno / Listar ajustes menores solicitados]

----------

_(Duplicar bloque de Slice según el mapa de la Sección 1.4)_

----------

Fase 3: Integración y Cierre de Feature (`@reviewer` & `Desarrollador`)

_Instrucción: Ejecutar solo cuando todos los slices estén marcados como completados._

-   [ ] **Prueba de Integración Manual (Desarrollador):** Recorrido E2E manual en entorno local, a criterio del desarrollador, revisando el flujo completo entre todos los slices en conjunto. No requiere framework de E2E automatizado.
-   [ ] **Auditoría Final (`@reviewer`):** Sin código muerto, contratos sincronizados entre backend/frontend y sin regresiones de seguridad.
-   [ ] **Auditoría de Seguridad (Criterios OWASP):** Revisada la Sección 4 y marcados los ítems aplicables o "N/A justificado".
-   [ ] **Definition of Done (Desarrollador):**
    -   [ ] `pnpm -C backend build` sin errores de TypeScript.
    -   [ ] `pnpm -C backend test` en verde.
    -   [ ] `pnpm -C frontend build` sin errores de TypeScript ni de Vite.
    -   [ ] `pnpm -C frontend test` en verde.
    -   [ ] `pnpm -C backend db:check` si el cambio toca base de datos.
    -   [ ] `docs/roadmap.md` actualizado con el estado final de la feature.
    -   [ ] Spec sincronizado y Bitácora de Desvíos (Sección 5) actualizada.
-   [ ] **Gestión de Git (Desarrollador):** El manejo de Git (commits, ramas, push) corresponde exclusivamente al desarrollador; los agentes no hacen commits ni push.

----------

Sección 4: Auditoría de Seguridad (Criterios OWASP)

_Marcar cada ítem como verificado o indicar `N/A` con justificación cuando no aplique al alcance de la feature. Si el alcance no incluye autenticación/autorización, dejarlo explícito como `N/A justificado: autenticación/autorización fuera de alcance`._

-   [ ] **A01 / A07 — Control de acceso (si aplica):** Verificar autenticación/autorización y permisos; si no aplica al alcance, indicar `N/A justificado: autenticación/autorización fuera de alcance`.
-   [ ] **A02 — Secretos y entorno:** Sin credenciales reales en código ni en Git; variables sensibles solo vía entorno.
-   [ ] **A03 — Consultas y persistencia:** SQL parametrizado, sin concatenación ni exposición de detalles de conexión.
-   [ ] **A04 / A05 — Validación y exposición:** Validación en frontera de toda entrada externa, límites de payload/CORS según aplique y respuestas sin información interna.
-   [ ] **A09 — Manejo de errores y logging:** Errores genéricos sin stack traces ni rutas internas; logs sin secretos.

----------

5. Bitácora de Desvíos (Registro Vivo)

_Instrucción: Registrar en 1-2 líneas cualquier cambio respecto a la Fase 1 descubierto durante la implementación o las pruebas manuales para mantener la spec fiel al código. Al corregir el spec, marca el texto modificado con un asterisco (`*`) que enlace a la entrada correspondiente de esta bitácora (glosario de desvíos)._

-   **[Slice / Fecha] (`*`):** [Qué cambió respecto al plan original y por qué].
