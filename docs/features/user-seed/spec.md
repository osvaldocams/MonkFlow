Feature: userSeed

> **Ruta del spec:** `docs/features/user-seed/spec.md` (carpeta en kebab-case; nombre de la feature en roadmap en camelCase, `userSeed`).
> **Contexto Base:** Leer `docs/AGENTS.md`, `docs/product.md` y `docs/stack.md` antes de iniciar. El estado de la feature se gestiona en `docs/roadmap.md`.

----------

Fase 1: Alcance Global y División en Slices (`@orchestrator`)

1.1 Definición y Alcance

-   **Tipo de feature:** Infraestructura / Scaffold.
-   **Objetivo:** disponer de un usuario base persistido en PostgreSQL, exponerlo mediante `GET /api/users/me` y consumirlo en el `AppShell` para sustituir el nombre dummy `"Usuario demo"`. El servicio que resuelve al usuario actual queda aislado como punto de sustitución para la futura integración de autenticación, sin construir un sistema de usuarios en esta iteración.
-   **Fuera de alcance (No hacer):**
    -   Login, logout real, sesiones, tokens, contraseñas, cookies o middleware de autenticación.
    -   CRUD de usuarios, listados, búsqueda, roles, permisos o multiusuario.
    -   Edición de perfil o formularios de usuario.
    -   Página de usuario, nueva entrada de navegación o cambios en las rutas del frontend.
    -   Email, credenciales o cualquier dato personal real en el seed.
    -   Cambios en los enablers existentes ni nuevas dependencias.
-   **Registro en roadmap:** añadir `userSeed` en `docs/roadmap.md` dentro de Fase 1 con estado `[~]` y enlace a `docs/features/user-seed/spec.md`.

1.2 Requisitos Previos y Modelo de Datos Global

-   **Enablers / Dependencias:** `db-spec`, `backend-spec`, `frontend-spec` y `ui-base-spec` (todos completados). No se requieren variables de entorno nuevas.
-   **Datos, migraciones y contratos API:**
    -   **Tabla `users`** (Drizzle, PostgreSQL):
        -   `id`: `uuid` primaria, no nula, default `gen_random_uuid()`.
        -   `name`: `varchar(120)` no nula; se valida en el seed que no esté vacía.
        -   `created_at`: `timestamp with time zone` no nulo, default `now()`.
        -   `updated_at`: `timestamp with time zone` no nulo, default `now()`.
        -   Sin `email` ni credenciales en esta iteración; se añadirán con migraciones incrementales cuando exista autenticación.
    -   **Migración:** generar una migración nueva con `pnpm -C backend db:generate` y aplicarla con `pnpm -C backend db:migrate`. No editar migraciones ya aplicadas.
    -   **Seed:** `backend/src/db/seed.ts`, ejecutado con `pnpm -C backend db:seed`:
        -   Constantes compartidas en `backend/src/db/default-user.ts`: UUID fijo `00000000-0000-4000-8000-000000000001` y nombre `"Usuario base"`.
        -   Inserción idempotente con conflicto por `id` (`onConflictDoNothing`) para no duplicar ni sobrescribir cambios manuales.
        -   Cierre limpio del pool en `finally` y código de salida distinto de cero en caso de error, sin imprimir credenciales.
        -   No se ejecuta automáticamente desde `db:migrate` ni desde el arranque del servidor.
    -   **Contrato API:** `GET /api/users/me`
        -   Sin `body`, `params` ni `query`; no aplica middleware `validate(...)`.
        -   Respuesta `200 OK`:
            ```json
            {
                "id": "00000000-0000-4000-8000-000000000001",
                "name": "Usuario base",
                "createdAt": "2026-01-01T00:00:00.000Z",
                "updatedAt": "2026-01-01T00:00:00.000Z"
            }
            ```
        -   `404 Not Found` con `{ "status": "error", "message": "Usuario no encontrado" }` si el usuario base no existe (seed no ejecutado).
        -   `500 Internal Server Error` genérico ante errores inesperados, sin stack trace ni detalles internos.
        -   Fechas serializadas como ISO 8601 UTC.
        -   El servicio `users.service.ts` encapsula la resolución del usuario actual (hoy por UUID base); en el futuro la autenticación sustituirá esa resolución sin cambiar el contrato HTTP.
-   **Impacto hacia adelante:** las features de cuentas, movimientos y etiquetas podrán referenciar el UUID base como `user_id` y resolver al usuario actual mediante el mismo servicio; la autenticación futura reemplazará `getCurrentUser()` por la identidad de sesión.
-   **Archivos y zonas afectadas:**
    -   Backend permitido: `backend/src/db/schema.ts`, `backend/src/db/default-user.ts`, `backend/src/db/seed.ts`, migraciones generadas en `backend/drizzle/`, `backend/package.json` (script `db:seed`), `backend/src/schemas/user.schema.ts`, `backend/src/services/users.service.ts`, `backend/src/controllers/users.controller.ts`, `backend/src/routes/users.routes.ts`, `backend/src/routes/index.ts` y `backend/http/users.http`.
    -   Frontend permitido: `frontend/src/schemas/user.schemas.ts`, `frontend/src/api/users.api.ts`, `frontend/src/hooks/useCurrentUserQuery.ts` y `frontend/src/components/templates/AppShell.tsx`.
    -   Tests (solo `@tester`): `backend/tests/users.test.ts`, `frontend/src/components/templates/AppShell.test.tsx` y tests nuevos junto al código de frontend si aplican.
    -   Prohibido: autenticación/sesiones, CRUD de usuarios, nuevas rutas o páginas de UI, cambios en `docs/enablers/` y dependencias no justificadas.
-   **Comandos de verificación específicos:**
    -   `docker compose up -d`
    -   `pnpm -C backend db:generate`
    -   `pnpm -C backend db:migrate`
    -   `pnpm -C backend db:seed` (ejecutarlo dos veces para comprobar idempotencia)
    -   `pnpm -C backend db:check`
    -   `pnpm -C backend build` y `pnpm -C backend test`
    -   `pnpm -C frontend build` y `pnpm -C frontend test`
    -   Prueba manual de `GET /api/users/me` (`backend/http/users.http` o `curl`).

1.3 Criterios de Aceptación Globales

-   [x] Existe la tabla `users` con `id`, `name`, `created_at` y `updated_at`, creada mediante migración versionada.
-   [x] `pnpm -C backend db:seed` inserta el usuario base de forma idempotente y repetirlo no duplica filas ni sobrescribe cambios.
-   [x] `GET /api/users/me` responde `200` con el usuario base y fechas ISO 8601 UTC; responde `404` si el seed no se ha ejecutado.
-   [x] El `AppShell` muestra el nombre del usuario devuelto por la API en sidebar y drawer, con estados de carga y error en español, y sin el texto dummy `"Usuario demo"`.
-   [x] No se introduce autenticación, CRUD de usuarios, páginas nuevas ni dependencias adicionales.
-   [x] Builds y tests de backend y frontend en verde; auditoría `owasp-review` revisada.

1.4 Mapa de Vertical Slices (Orden de Ejecución)

1.  **Slice 1:** Persistencia, seed idempotente y contrato HTTP `GET /api/users/me` (esquema, migración, seed, servicio, controlador, ruta, prueba `.http` y tests backend).
2.  **Slice 2:** Consumo del usuario actual en el `AppShell` (schema Zod, capa API, hook de TanStack Query, integración UI con estados y tests frontend).

----------

Fase 2: Ejecución Iterativa por Slice

Slice 1: Persistencia, seed y endpoint del usuario actual

-   **Zona y archivos del slice:**
    -   Permitidos: `backend/src/db/schema.ts`, `backend/src/db/default-user.ts`, `backend/src/db/seed.ts`, `backend/drizzle/**`, `backend/package.json`, `backend/src/schemas/user.schema.ts`, `backend/src/services/users.service.ts`, `backend/src/controllers/users.controller.ts`, `backend/src/routes/users.routes.ts`, `backend/src/routes/index.ts`, `backend/http/users.http`.
    -   Prohibidos: autenticación/sesiones, CRUD de usuarios, frontend y tests automatizados (salvo los que cree `@tester` en `backend/tests/users.test.ts`).
-   **Implementación (`@implementer`):** Skills aplicables: `db-migration`, `monkflow-backend-endpoint`. Respetar Zod en la frontera (sin entradas externas en este endpoint), servicio sin `Request`/`Response`, controlador sin acceso a `db`, errores con `DomainError`/`null` según corresponda y consultas parametrizadas con Drizzle.
-   **Tests (`@tester`):** `backend-tests`; cubrir `200`, `404` sin seed y `500` genérico con dobles de `db`/servicio, sin red real. Verificar además la idempotencia del seed y los comandos de migración/seed.
-   **Revisión (`@reviewer`):** Aplicar `owasp-review` y criterios de calidad del stack; registrar veredicto y hallazgos graves/menores. `A01` y `A07` deben quedar como `N/A justificado` (sin auth por diseño); revisar que no haya secretos, PII real ni SQL concatenado.
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [x] Migración aplicada y seed ejecutado dos veces en local.
    -   [x] `GET /api/users/me` comprobado con `.http`/`curl`, incluyendo el caso sin seed si aplica.
    -   [x] **Deltas post-prueba aplicados:** Validación runtime de la respuesta con `userResponseSchema.safeParse` en `users.controller.ts` (fallo → `500` genérico, sin mapear a `400` ni exponer detalles) y alineación de `name` a `min(1).max(120)` en `user.schema.ts`.

Slice 2: Consumo del usuario actual en el AppShell

-   **Zona y archivos del slice:**
    -   Permitidos: `frontend/src/schemas/user.schemas.ts`, `frontend/src/api/users.api.ts`, `frontend/src/hooks/useCurrentUserQuery.ts`, `frontend/src/components/templates/AppShell.tsx`.
    -   Prohibidos: backend, nuevas páginas/rutas/navegación, autenticación/sesión, logout real, `UserFooter` salvo justificación reportada y tests automatizados (salvo los que cree `@tester`).
-   **Implementación (`@implementer`):** Skill aplicable: `monkflow-frontend-feature`. Usar `apiClient`, validar respuesta con Zod, `queryKey: ["users", "me"]`, sin mutaciones ni estados optimistas. En `AppShell`, estados `loading` (`"Cargando usuario…"`), `error` (`"Usuario no disponible"`) y `success` (nombre real), usando los tokens y la accesibilidad existentes.
-   **Tests (`@tester`):** `frontend-tests`; cubrir render con nombre de usuario, estado de carga y error, y preservar los tests existentes del shell (adaptar el wrapper con `QueryClientProvider` o mock de API). Consultar por rol/texto accesible.
-   **Revisión (`@reviewer`):** Aplicar `owasp-review` y calidad; verificar ausencia de `fetch` directo, `any`, mensajes técnicos y textos dummy.
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [x] Con backend y base levantados, la sidebar y el drawer muestran `"Usuario base"`.
    -   [x] El estado de error se muestra de forma controlada si la API no responde.
    -   [x] **Deltas post-prueba aplicados:** Ninguno.

----------

Fase 3: Integración y Cierre de Feature (`@reviewer` & `Desarrollador`)

-   [x] **Prueba de Integración Manual (Desarrollador):** Recorrido E2E manual en entorno local: migración → seed → API → UI, comprobando sidebar, drawer y fallback de error.
-   [x] **Auditoría Final (`@reviewer`):** Sin código muerto, contrato sincronizado entre backend/frontend y sin regresiones de seguridad.
    -   Veredicto: aprobado con menores (sin hallazgos graves); único menor no bloqueante: export `NewUser` sin uso en `backend/src/db/schema.ts`.
-   [x] **Auditoría de Seguridad:** Ejecutar `owasp-review` sobre la feature y registrar veredicto y `N/A justificados`.
    -   Veredicto `owasp-review`: aprobado con menores; A01, A07 y A10 `N/A justificado` (sin auth por diseño; sin peticiones salientes controladas por el usuario); resto de categorías revisadas sin hallazgos.
-   [x] **Definition of Done:** Cumplir el checklist de `AGENTS.md §5` y los comandos específicos de la Sección 1.2.
    -   [x] `docs/roadmap.md` actualizado con el estado final de la feature.
    -   [x] Spec sincronizado y Bitácora de Desvíos (Sección 4) actualizada.
-   [x] **Gestión de Git (Desarrollador):** El manejo de Git (commits, ramas, push) corresponde exclusivamente al desarrollador; los agentes no hacen commits ni push.

----------

4. Bitácora de Desvíos (Registro Vivo)

-   **[2026-12-29] Corrección post-revisión manual (mejora de robustez, sin desvío de contrato):** En `backend/src/controllers/users.controller.ts`, la respuesta de `GET /api/users/me` se valida en runtime con `userResponseSchema.safeParse` y se responde `200` con `parsed.data`; si falla se lanza un `Error` genérico que `errorHandler` traduce a `500` genérico (`{ "status": "error", "message": "Error interno del servidor" }`), sin pasar `parsed.error`/ZodError a `next()` para no mapearlo a `400` ni exponer detalles. Se alineó `name` a `min(1).max(120)` en `backend/src/schemas/user.schema.ts` (coherente con `varchar(120)` y el schema del frontend). Se añadió test de regresión en `backend/tests/users.test.ts` (filas inválidas → `500` genérico, no `400`). El contrato HTTP de la Sección 1.2 no cambia.
-   **[2026-12-29] Auditoría final y cierre:** Veredicto final aprobado con menores (sin hallazgos graves); A01, A07 y A10 `N/A justificado` (sin auth por diseño; sin peticiones salientes controladas por el usuario); resto de categorías revisadas sin hallazgos. Único menor no bloqueante: export `NewUser` sin uso en `backend/src/db/schema.ts`. Evidencia verde: `pnpm -C backend test` 8 passed, `pnpm -C frontend test` 32 passed, `pnpm -C backend build` OK, `pnpm -C frontend build` OK, `pnpm -C frontend lint` OK, `pnpm -C backend db:check` OK. Checkpoints manuales de Slice 1 y Slice 2 y prueba de integración manual de Fase 3 confirmados por el Desarrollador.
