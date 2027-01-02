Feature: accounts

> **Ruta del spec:** `docs/features/accounts/spec.md` (carpeta en kebab-case; nombre de la feature en roadmap en camelCase, `accounts`).
> **Contexto Base:** Leer `docs/AGENTS.md`, `docs/product.md` y `docs/stack.md` antes de iniciar. El estado de la feature se gestiona en `docs/roadmap.md`.

----------

Fase 1: Alcance Global y División en Slices (`@orchestrator`)

1.1 Definición y Alcance

-   **Tipo de feature:** CRUD.
-   **Objetivo:** gestionar el catálogo de cuentas financieras del usuario base (banco o efectivo), con saldo inicial opcional, listado, detalle, renombrado y eliminación. Deja la tabla `accounts` y los contratos HTTP listos para que la feature de Movements actualice balances de forma atómica y relacione movimientos con cuentas.
-   **Fuera de alcance (No hacer):**
    -   Feature de Movements: tabla `movements`, creación/edición/listado de movimientos, actualización atómica de balances, tipos de movimiento o transferencias entre cuentas.
    -   Relaciones inversas `incomeMovements` / `expenseMovements`: pertenecen al modelo de Movements y se declararán cuando exista esa tabla; en `accounts` no se añaden columnas ni relaciones especulativas.
    -   Regla de borrado con movimientos: hoy `DELETE` elimina cuentas sin comprobar movimientos porque la tabla no existe. La FK `onDelete: restrict` y la respuesta `422` se incorporarán en la feature Movements.
    -   Edición de `kind` o `balance` vía API: `PATCH` solo modifica `name`; el balance solo lo modificarán los movimientos en su feature.
    -   Paginación, filtros, búsqueda u orden configurable: el listado devuelve un array plano ordenado por `created_at ASC`; la paginación será una feature aparte.
    -   Autenticación/multiusuario real: se filtra por el usuario actual resuelto con `getCurrentUser()` (usuario base del seed); no hay sesiones, tokens ni permisos.
    -   Múltiples monedas o símbolo de moneda específico: el frontend formatea el balance en formato genérico `$1,234.56`, sin código ISO de moneda.
    -   Edición del usuario, seed de cuentas demo, toasts, nuevas rutas o entradas de navegación.
-   **Registro en roadmap:** añadir `accounts` en `docs/roadmap.md` dentro de Fase 1 con estado `[~]` y enlace a `docs/features/accounts/spec.md`.

1.2 Requisitos Previos y Modelo de Datos Global

-   **Enablers / Dependencias:** `db-spec`, `backend-spec`, `frontend-spec`, `design-tokens-spec`, `ui-base-spec` y `userSeed` (todos completados). El usuario base debe existir en la tabla `users` (ejecutar `pnpm -C backend db:seed` antes de probar la UI o los endpoints de cuentas). No se requieren variables de entorno nuevas.
-   **Dependencias nuevas de frontend:** `react-hook-form` y `@hookform/resolvers`, exigidas por `docs/stack.md` para formularios con Zod pero aún ausentes en `frontend/package.json`. Instalar con `pnpm -C frontend add react-hook-form @hookform/resolvers` y actualizar `frontend/pnpm-lock.yaml`. No añadir otras dependencias (sin librerías de toast, fechas o dinero).
-   **Datos, migraciones y contratos API:**
    -   **Tabla `accounts`** (Drizzle, PostgreSQL):
        -   `id`: `uuid` primaria, no nula, default `gen_random_uuid()`.
        -   `user_id`: `uuid` no nulo, FK → `users.id` con `onDelete: restrict`; índice `accounts_user_id_idx`.
        -   `name`: `varchar(120)` no nulo.
        -   `kind`: enum PostgreSQL `account_kind` con valores `bank` y `cash`; no nulo.
        -   `balance`: `numeric(14,2)` no nulo, default `'0.00'`. Admite saldos negativos (hasta 12 dígitos enteros y 2 decimales). No se usan floats.
        -   `created_at`: `timestamp with time zone` no nulo, default `now()`.
        -   `updated_at`: `timestamp with time zone` no nulo, default `now()`; se actualiza en cada `PATCH`.
        -   Sin constraint de unicidad de `name`: se permiten nombres duplicados.
    -   **Migración:** generar una migración nueva con `pnpm -C backend db:generate` y aplicarla con `pnpm -C backend db:migrate`. No editar migraciones ya aplicadas. No hay seed de cuentas.
    -   **Formato de dinero:** la API transporta `balance` como string decimal canónico con dos decimales (`"0.00"`, `"1250.50"`, `"-45.00"`). La entrada admite hasta 12 dígitos enteros y 0–2 decimales (p. ej. `"1250"`, `"1250.5"`, `"-0.25"`) y se normaliza a dos decimales; `-0`/`-0.00` se normaliza a `"0.00"`. Se permiten saldos negativos. La UI formatea sin símbolo de moneda concreto: `$1,234.56` y `-$1,234.56` para negativos.
    -   **Esquemas Zod (backend y frontend sincronizados):**
        -   `accountKindSchema`: `z.enum(["bank", "cash"])`.
        -   `moneySchema` (entrada): string con signo negativo opcional, 1–12 dígitos enteros y 0–2 decimales; transforma/normaliza a string canónico con dos decimales.
        -   `accountResponseSchema`: `{ id: uuid, name: string min(1) max(120), kind: accountKindSchema, balance: string canónico con dos decimales, createdAt: ISO 8601 UTC, updatedAt: ISO 8601 UTC }`. No incluye `userId` (uso interno).
        -   `createAccountSchema`: `z.strictObject({ name: string.trim().min(1).max(120), kind: accountKindSchema, balance: moneySchema.optional() })`; si `balance` no se envía se guarda `"0.00"`.
        -   `updateAccountSchema`: `z.strictObject({ name: string.trim().min(1).max(120) })`; rechaza cualquier campo extra (`balance`, `kind`, etc.) con `400`.
        -   `accountParamsSchema`: `z.strictObject({ id: z.uuid() })`.
        -   `accountListResponseSchema`: `z.array(accountResponseSchema)`.
    -   **Contratos HTTP** (router `accounts.routes.ts` montado en `/api/accounts`; validación previa con middleware `validate(...)` y servicios que resuelven el usuario actual con `getCurrentUser()`; si no existe el usuario base se lanza `DomainError("Usuario no encontrado", 404)`):

        | Método y ruta | Request | Respuesta éxito | Errores |
        | --- | --- | --- | --- |
        | `POST /api/accounts` | body `createAccountSchema` | `201` `AccountResponse` | `400` validación · `404` `"Usuario no encontrado"` · `500` genérico |
        | `GET /api/accounts` | — | `200` `AccountResponse[]` (array plano, `created_at ASC`, solo del usuario actual) | `404` usuario no encontrado · `500` genérico |
        | `GET /api/accounts/:id` | params `accountParamsSchema` | `200` `AccountResponse` | `400` id inválido · `404` `"Cuenta no encontrada"` · `500` genérico |
        | `PATCH /api/accounts/:id` | params `accountParamsSchema` + body `updateAccountSchema` | `200` `AccountResponse` actualizado (`updated_at` renovado; `kind` y `balance` intactos) | `400` validación o campos extra · `404` cuenta no encontrada · `500` genérico |
        | `DELETE /api/accounts/:id` | params `accountParamsSchema` | `204` sin body | `400` id inválido · `404` cuenta no encontrada · `500` genérico |

        -   Ejemplo de respuesta `AccountResponse`:
            ```json
            {
                "id": "3f1c2a8e-6b0d-4c7e-9a51-8f6b2d4e1c90",
                "name": "Cuenta de nómina",
                "kind": "bank",
                "balance": "1250.50",
                "createdAt": "2026-12-30T10:00:00.000Z",
                "updatedAt": "2026-12-30T10:00:00.000Z"
            }
            ```
        -   Formato de error de validación (`400`): `{ "status": "error", "message": "Solicitud inválida", "errors": [{ "path": "name", "message": "..." }] }` (producido por `validate(...)`/`error-handler.ts`).
        -   Formato de error de recurso (`404`): `{ "status": "error", "message": "Cuenta no encontrada" }` o `{ "status": "error", "message": "Usuario no encontrado" }`.
        -   `500`: `{ "status": "error", "message": "Error interno del servidor" }` sin stack trace ni detalles internos.
        -   Los controladores validan la respuesta propia con `accountResponseSchema.safeParse` / `accountListResponseSchema.safeParse`; si falla se lanza un `Error` genérico para que `errorHandler` responda `500` (no `400`) sin filtrar el error Zod.
        -   Todas las consultas y mutaciones de cuenta se filtran por `user_id = usuario actual` (incluido `GET/:id`, `PATCH` y `DELETE`), de modo que un id de otro usuario responda `404`.
        -   `DELETE` hoy no comprueba movimientos. Cuando exista Movements, la regla será `422` con `{ "status": "error", "message": "La cuenta tiene movimientos asociados" }`; no se implementa ni se simula en esta feature.
-   **Impacto hacia adelante:**
    -   Movements referenciará `accounts.id` (una o varias cuentas según el tipo de movimiento) con `onDelete: restrict`, actualizará `accounts.balance` y `updated_at` de forma atómica dentro de transacciones y activará el `422` de borrado con movimientos.
    -   Las relaciones opuestas `incomeMovements` / `expenseMovements` se declararán en el modelo de Movements, no en `accounts`.
    -   La paginación futura podrá cambiar el contrato de `GET /api/accounts` (hoy array plano) en una feature separada.
-   **Archivos y zonas afectadas:**
    -   Backend permitido: `backend/src/db/schema.ts`, migraciones generadas en `backend/drizzle/**`, `backend/src/schemas/account.schema.ts`, `backend/src/services/accounts.service.ts`, `backend/src/controllers/accounts.controller.ts`, `backend/src/routes/accounts.routes.ts`, `backend/src/routes/index.ts` y `backend/http/accounts.http`.
    -   Frontend permitido: `frontend/package.json`, `frontend/pnpm-lock.yaml`, `frontend/src/schemas/account.schemas.ts`, `frontend/src/api/accounts.api.ts`, `frontend/src/hooks/useAccountsQuery.ts`, `frontend/src/hooks/useAccountQuery.ts`, `frontend/src/hooks/useAccountMutations.ts`, `frontend/src/lib/money.ts`, átomos/moléculas nuevos de UI para botones y campos de formulario accesibles con tokens (`frontend/src/components/atoms/Button.tsx`, `frontend/src/components/molecules/FormField.tsx`), componentes de cuentas en `frontend/src/components/molecules/` y `frontend/src/components/organisms/AccountsSection.tsx`, y `frontend/src/pages/SettingsPage.tsx`.
    -   Tests (solo `@tester`): `backend/tests/accounts.test.ts`, `frontend/src/pages/SettingsPage.test.tsx`, `frontend/src/lib/money.test.ts`, `frontend/src/api/accounts.api.test.ts` y tests junto a componentes/hooks de cuentas si aplican.
    -   Prohibido: tablas o endpoints de Movements/Tags/Auth, nuevas rutas o entradas de navegación, cambios en `docs/enablers/`, toasts, dependencias adicionales a `react-hook-form` y `@hookform/resolvers`, seeds de cuentas.
-   **Comandos de verificación específicos:**
    -   `docker compose up -d`
    -   `pnpm -C backend db:generate`
    -   `pnpm -C backend db:migrate`
    -   `pnpm -C backend db:seed` (usuario base existe)
    -   `pnpm -C backend db:check`
    -   `pnpm -C backend build` y `pnpm -C backend test`
    -   `pnpm -C frontend install` (instala RHF + resolvers)
    -   `pnpm -C frontend build`, `pnpm -C frontend test` y `pnpm -C frontend lint`
    -   Prueba manual de endpoints con `backend/http/accounts.http` o `curl`.

1.3 Criterios de Aceptación Globales

-   [ ] Existe la tabla `accounts` con `id`, `user_id` (FK a `users`), `name`, `kind` (`bank`/`cash`), `balance` (`numeric(14,2)`, default `0.00`), `created_at` y `updated_at`, creada mediante migración versionada.
-   [ ] `POST /api/accounts` crea cuentas para el usuario base con `balance` opcional (`0.00` por defecto), acepta saldos negativos, normaliza a dos decimales y devuelve `201` con fechas ISO 8601 UTC; rechaza campos extra con `400`.
-   [ ] `GET /api/accounts` devuelve un array plano con las cuentas del usuario ordenadas por creación; `[]` si no hay cuentas.
-   [ ] `GET /api/accounts/:id` devuelve la cuenta o `404` si no existe; un id no UUID responde `400`.
-   [ ] `PATCH /api/accounts/:id` solo modifica `name` y `updated_at`; `kind` y `balance` permanecen intactos; intentar enviar `balance`, `kind` u otro campo extra responde `400`.
-   [ ] `DELETE /api/accounts/:id` responde `204` sin body y `404` si la cuenta no existe o no pertenece al usuario; la regla `422` con movimientos queda documentada como pendiente de Movements.
-   [ ] En `/configuracion` existe una subsección "Cuentas" con formulario de creación y lista de cuentas actuales; el formulario maneja validación en español, estado pendiente, éxito y error, y la lista cubre carga, vacío, error y éxito.
-   [ ] La UI permite ver el detalle de una cuenta (vía `GET /:id` con estados de carga/error), editar solo su nombre desde el detalle y eliminar con confirmación inline; el saldo se muestra en formato genérico `$1,234.56` (negativo `-$1,234.56`) con `tabular-nums`.
-   [ ] No se introducen Movements, relaciones inversas, paginación, auth, nuevas rutas/navegación, toasts ni dependencias fuera de `react-hook-form` y `@hookform/resolvers`.
-   [ ] Builds y tests de backend y frontend en verde; auditoría `owasp-review` revisada.

1.4 Mapa de Vertical Slices (Orden de Ejecución)

1.  **Slice 1:** `POST /api/accounts` — esquema `accounts` + migración + creación + formulario "Cuentas" en Configuración (con feedback de éxito).
2.  **Slice 2:** `GET /api/accounts` — listado de cuentas del usuario + lista en Configuración con estados de carga, vacío, error y éxito.
3.  **Slice 3:** `GET /api/accounts/:id` — detalle de cuenta + panel de detalle inline en la lista.
4.  **Slice 4:** `PATCH /api/accounts/:id` — renombrado de cuenta + edición de nombre dentro del detalle.
5.  **Slice 5:** `DELETE /api/accounts/:id` — eliminación de cuenta + confirmación inline en la lista.

----------

Fase 2: Ejecución Iterativa por Slice

Slice 1: Crear cuenta (`POST /api/accounts`) + formulario en Configuración

-   **Zona y archivos del slice:**
    -   Permitidos:
        -   Backend: `backend/src/db/schema.ts`, `backend/drizzle/**`, `backend/src/schemas/account.schema.ts`, `backend/src/services/accounts.service.ts` (creación y resolución del usuario actual), `backend/src/controllers/accounts.controller.ts` (creación), `backend/src/routes/accounts.routes.ts`, `backend/src/routes/index.ts`, `backend/http/accounts.http`.
        -   Frontend: `frontend/package.json`, `frontend/pnpm-lock.yaml`, `frontend/src/schemas/account.schemas.ts`, `frontend/src/api/accounts.api.ts`, `frontend/src/hooks/useAccountMutations.ts`, `frontend/src/lib/money.ts`, `frontend/src/components/atoms/Button.tsx`, `frontend/src/components/molecules/FormField.tsx`, `frontend/src/components/molecules/AccountForm.tsx`, `frontend/src/components/organisms/AccountsSection.tsx`, `frontend/src/pages/SettingsPage.tsx`.
    -   Prohibidos: endpoints `GET`/`PATCH`/`DELETE` de cuentas, tabla/relaciones de Movements, lista de cuentas todavía (Slice 2), tests automatizados (salvo los que cree `@tester`).
-   **Implementación (`@implementer`):** Skills aplicables: `db-migration`, `monkflow-backend-endpoint`, `monkflow-frontend-feature`.
    -   Backend: definir `accountKind` (`pgEnum`), tabla `accounts` con FK a `users`, índice de `user_id` y default `'0.00'`; generar migración. Implementar `createAccount(input)` en el servicio resolviendo el usuario actual (`getCurrentUser()`; `null` → `DomainError("Usuario no encontrado", 404)`), normalizando el balance y devolviendo la fila creada; controlador delgado que valida la respuesta con `accountResponseSchema.safeParse` (fallo → `Error` genérico → `500`) y responde `201`. Registrar `POST /` con `validate(createAccountSchema, "body")`.
    -   Frontend: instalar `react-hook-form` y `@hookform/resolvers`; crear `account.schemas.ts` espejo; `createAccount(input)` en `accounts.api.ts` usando `apiClient` y parseando la respuesta; mutación `useCreateAccountMutation` que invalide `["accounts"]`; `Button` y `FormField` accesibles con tokens (label asociado, error con `aria`); `AccountForm` con Nombre, Tipo (`Banco`/`Efectivo`, obligatorio), Saldo inicial opcional (`0.00`, admite negativos y punto decimal), submit "Crear cuenta", estado pendiente, mensajes en español y limpieza del formulario + confirmación `aria-live` "Cuenta creada correctamente." al terminar. `AccountsSection` con encabezado `h2` "Cuentas" montado en `SettingsPage` (retirar el badge "En construcción" de Configuración).
-   **Tests (`@tester`):** `backend-tests` y `frontend-tests`. Backend: `201` con balance por defecto `"0.00"`, balance enviado normalizado (`"10.5"` → `"10.50"`, negativos, `-0.00` → `"0.00"`), `400` por nombre vacío/largo, `kind` inválido, balance con formato inválido o campos extra, `404` sin usuario base, `500` genérico por fallo de BD y por respuesta inválida. Frontend: render accesible del formulario, validaciones en español, creación exitosa, error de API y estado pendiente; consultar por rol/etiqueta.
-   **Revisión (`@reviewer`):** Aplicar `owasp-review` y criterios de calidad del stack; registrar veredicto y hallazgos graves/menores. Verificar `z.strictObject`, ausencia de SQL concatenado, `user_id` desde el servidor (no del body), validación runtime de respuesta y sin `any`/`fetch` directo.
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [ ] Migración aplicada y `pnpm -C backend db:check` en verde.
    -   [ ] `POST /api/accounts` probado con `.http`/`curl` (incluido balance omitido y negativo).
    -   [ ] En `http://localhost:5173/configuracion` se crea una cuenta y se ve el mensaje de éxito.
    -   [ ] **Deltas post-prueba aplicados:** [Ninguno / Listar ajustes menores solicitados]

Slice 2: Listar cuentas (`GET /api/accounts`) + lista en Configuración

-   **Zona y archivos del slice:**
    -   Permitidos:
        -   Backend: `backend/src/services/accounts.service.ts` (listado), `backend/src/controllers/accounts.controller.ts` (listado), `backend/src/routes/accounts.routes.ts`, `backend/http/accounts.http`.
        -   Frontend: `frontend/src/schemas/account.schemas.ts`, `frontend/src/api/accounts.api.ts`, `frontend/src/hooks/useAccountsQuery.ts`, `frontend/src/lib/money.ts` (formato `$1,234.56` / `-$1,234.56`), componentes de molécula/organismo para `AccountsList` y `AccountsSection.tsx` (estados de la lista), `frontend/src/pages/SettingsPage.tsx` si requiere ajustes.
    -   Prohibidos: `GET /:id`, `PATCH`, `DELETE`, Movements, paginación/filtros, tests automatizados (salvo `@tester`).
-   **Implementación (`@implementer`):** Skills aplicables: `monkflow-backend-endpoint`, `monkflow-frontend-feature`.
    -   Backend: `listAccounts()` resuelve el usuario actual y devuelve sus cuentas ordenadas por `created_at ASC` (desempate estable por `id` si se desea); controlador valida con `accountListResponseSchema.safeParse` y responde `200` con el array plano.
    -   Frontend: `fetchAccounts()` parsea `accountListResponseSchema`; `useAccountsQuery` con `queryKey: ["accounts"]` y `retry: 1`; helper de formato de dinero basado en string (sin convertir a float): `$1,234.56`, negativo `-$1,234.56`; `AccountsSection` muestra "Tus cuentas" con estados: carga (`Spinner` + "Cargando cuentas…"), error ("No se pudieron cargar las cuentas." + botón "Reintentar"), vacío ("Aún no tienes cuentas. Crea tu primera cuenta.") y éxito (lista con nombre, tipo como texto "Banco"/"Efectivo", saldo formateado con `tabular-nums`). La mutación de creación del Slice 1 invalida `["accounts"]` para refrescar la lista.
-   **Tests (`@tester`):** `backend-tests` y `frontend-tests`. Backend: `200` con array de cuentas y fechas ISO, `[]` sin cuentas, `404` sin usuario base, `500` por fallo/respuesta inválida. Frontend: estados loading/empty/error/success, "Reintentar" vuelve a consultar, formateo de saldos positivos/negativos y texto de tipo; consultar por rol/texto accesible y sin clases CSS.
-   **Revisión (`@reviewer`):** Aplicar `owasp-review` y calidad; verificar filtrado por `user_id`, forma de respuesta y que no se introduzca paginación o estado optimista no pedido.
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [ ] `GET /api/accounts` devuelve las cuentas creadas en el Slice 1.
    -   [ ] La lista de Configuración muestra las cuentas, el estado vacío y el error controlado si la API falla.
    -   [ ] **Deltas post-prueba aplicados:** [Ninguno / Listar ajustes menores solicitados]

Slice 3: Detalle de cuenta (`GET /api/accounts/:id`) + panel de detalle

-   **Zona y archivos del slice:**
    -   Permitidos:
        -   Backend: `backend/src/services/accounts.service.ts` (obtención por id y usuario), `backend/src/controllers/accounts.controller.ts` (detalle), `backend/src/routes/accounts.routes.ts`, `backend/http/accounts.http`.
        -   Frontend: `frontend/src/api/accounts.api.ts`, `frontend/src/hooks/useAccountQuery.ts`, componente de detalle (`AccountDetail.tsx` o similar en `components/molecules/`), `AccountsSection.tsx`/lista para acción "Detalle" y expansión inline, `lib/money.ts` para fechas si aplica.
    -   Prohibidos: `PATCH`, `DELETE`, Movements, nuevas rutas, tests automatizados (salvo `@tester`).
-   **Implementación (`@implementer`):** Skills aplicables: `monkflow-backend-endpoint`, `monkflow-frontend-feature`.
    -   Backend: `getAccountById(id)` resuelve usuario actual (si falta → `404` usuario) y busca por `id` + `user_id`; devuelve `null` si no existe (controlador responde `404` "Cuenta no encontrada"). Ruta `GET /:id` con `validate(accountParamsSchema, "params")`; controlador valida respuesta con `accountResponseSchema.safeParse`.
    -   Frontend: `fetchAccountById(id)` con `apiClient.get` y parseo Zod; `useAccountQuery(id)` con `queryKey: ["accounts", id]` y `enabled` cuando hay id seleccionado. En cada cuenta de la lista, acción "Detalle" que expande un panel inline `aria-label`/encabezado "Detalle de cuenta"; el panel consulta `GET /:id` y muestra loading (`Spinner` + texto), error con "Reintentar" y éxito con nombre, tipo, saldo formateado, fecha de creación y actualización (formato legible en español); botón "Cerrar". Sin edición todavía.
-   **Tests (`@tester`):** `backend-tests` y `frontend-tests`. Backend: `200` cuenta existente, `400` id no UUID, `404` cuenta inexistente, `404` usuario inexistente, `500` fallo/respuesta inválida. Frontend: abrir detalle llama a `GET /:id`, estados loading/error/éxito, cerrar panel y no confundir cuentas; accesible por botón/heading.
-   **Revisión (`@reviewer`):** Aplicar `owasp-review` y calidad; verificar validación de params, filtrado por usuario y ausencia de fugas en mensajes de error.
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [ ] `GET /api/accounts/:id` responde `200` y `404`/`400` según corresponda.
    -   [ ] En la UI, "Detalle" carga y muestra la información de la cuenta seleccionada.
    -   [ ] **Deltas post-prueba aplicados:** [Ninguno / Listar ajustes menores solicitados]

Slice 4: Renombrar cuenta (`PATCH /api/accounts/:id`) + edición en el detalle

-   **Zona y archivos del slice:**
    -   Permitidos:
        -   Backend: `backend/src/services/accounts.service.ts` (renombrado), `backend/src/controllers/accounts.controller.ts` (actualización), `backend/src/routes/accounts.routes.ts`, `backend/http/accounts.http`.
        -   Frontend: `frontend/src/schemas/account.schemas.ts`, `frontend/src/api/accounts.api.ts`, `frontend/src/hooks/useAccountMutations.ts`, componente de edición (`AccountEditForm.tsx` o similar), `AccountDetail.tsx`/`AccountsSection.tsx` para habilitar "Editar nombre" dentro del detalle.
    -   Prohibidos: modificar `kind`/`balance` por API, `DELETE`, Movements, nuevas rutas, tests automatizados (salvo `@tester`).
-   **Implementación (`@implementer`):** Skills aplicables: `monkflow-backend-endpoint`, `monkflow-frontend-feature`.
    -   Backend: `renameAccount(id, name)` resuelve usuario actual, actualiza solo `name` y `updatedAt: new Date()` filtrando por `id` + `user_id`, con `.returning()`; si no hay fila devuelve `null` (`404`). Ruta `PATCH /:id` con `validate(accountParamsSchema, "params")` y `validate(updateAccountSchema, "body")`; `z.strictObject` rechaza `balance`, `kind` y campos extra con `400`. Controlador valida respuesta con `accountResponseSchema.safeParse`.
    -   Frontend: `updateAccount(id, input)` (PATCH + parseo Zod); `useUpdateAccountMutation` invalida `["accounts"]` y `["accounts", id]`; dentro del detalle cargado añadir botón "Editar nombre" que muestra un formulario con el nombre actual, validación Zod/RHF, botones "Guardar cambios"/"Cancelar", estado pendiente; tipo y saldo se muestran de solo lectura con nota "El tipo y el saldo no se editan aquí."; éxito actualiza detalle y lista; error inline en español.
-   **Tests (`@tester`):** `backend-tests` y `frontend-tests`. Backend: `200` cambia `name` y `updatedAt` manteniendo `kind`/`balance`, `400` nombre vacío/largo y campos extra (`balance`, `kind`), `404` cuenta/usuario, `500` fallo/respuesta inválida. Frontend: editar nombre exitoso, cancelar, validación, estado pendiente y error de API; verificar que no se ofrece edición de tipo/saldo.
-   **Revisión (`@reviewer`):** Aplicar `owasp-review` y calidad; verificar prevención de mass assignment, actualización de `updated_at` y sincronización de caché.
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [ ] `PATCH /api/accounts/:id` renombra y conserva balance/tipo; probar envío de `balance` y confirmar `400`.
    -   [ ] En la UI el nombre editado se refleja en detalle y lista sin recargar.
    -   [ ] **Deltas post-prueba aplicados:** [Ninguno / Listar ajustes menores solicitados]

Slice 5: Eliminar cuenta (`DELETE /api/accounts/:id`) + confirmación inline

-   **Zona y archivos del slice:**
    -   Permitidos:
        -   Backend: `backend/src/services/accounts.service.ts` (eliminación), `backend/src/controllers/accounts.controller.ts` (eliminación), `backend/src/routes/accounts.routes.ts`, `backend/http/accounts.http`.
        -   Frontend: `frontend/src/api/accounts.api.ts`, `frontend/src/hooks/useAccountMutations.ts`, componentes de lista/confirmación (`AccountListItem`, `DeleteAccountConfirm` o integrado en `AccountsSection.tsx`).
    -   Prohibidos: regla de movimientos/`422` (diferida a Movements), `Movements`, nuevas rutas, tests automatizados (salvo `@tester`).
-   **Implementación (`@implementer`):** Skills aplicables: `monkflow-backend-endpoint`, `monkflow-frontend-feature`.
    -   Backend: `deleteAccount(id)` resuelve usuario actual y elimina filtrando por `id` + `user_id` con `.returning()`; si no hay fila devuelve `null` (`404`). Ruta `DELETE /:id` con `validate(accountParamsSchema, "params")`; controlador responde `204` sin body. No se consulta ninguna tabla de movimientos.
    -   Frontend: `deleteAccount(id)` con `apiClient.delete`; `useDeleteAccountMutation` invalida `["accounts"]` y elimina/olvida `["accounts", id]`. En cada cuenta, botón "Eliminar" que abre confirmación inline ("¿Eliminar la cuenta «{name}»? Esta acción no se puede deshacer."), botones "Confirmar eliminación" y "Cancelar"; estado pendiente deshabilitado, error inline en español (preparado para mostrar el futuro `422` "La cuenta tiene movimientos asociados"), éxito elimina la fila de la lista.
-   **Tests (`@tester`):** `backend-tests` y `frontend-tests`. Backend: `204` sin body, `400` id inválido, `404` cuenta/usuario, `500` fallo. Frontend: abrir confirmación, cancelar sin llamar a la API, confirmar y eliminar, estado pendiente y error de API; consultar por rol/texto accesible.
-   **Revisión (`@reviewer`):** Aplicar `owasp-review` y calidad; verificar `204` sin body, alcance por usuario y que la confirmación no envíe la petición al cancelar.
-   **Checkpoint Manual (`Desarrollador`, gestionado por `@orchestrator`):**
    -   [ ] `DELETE /api/accounts/:id` responde `204` y la cuenta desaparece del listado.
    -   [ ] La UI pide confirmación y cancela sin borrar; un error se muestra de forma controlada.
    -   [ ] **Deltas post-prueba aplicados:** [Ninguno / Listar ajustes menores solicitados]

----------

Fase 3: Integración y Cierre de Feature (`@reviewer` & `Desarrollador`)

-   [ ] **Prueba de Integración Manual (Desarrollador):** Recorrido E2E manual en entorno local: migración → seed de usuario → crear cuenta (con y sin saldo inicial, incluido negativo) → verla en la lista → abrir detalle → renombrar → eliminar con confirmación; revisar estados de carga, vacío y error. No requiere framework de E2E automatizado.
-   [ ] **Auditoría Final (`@reviewer`):** Sin código muerto, contratos Zod sincronizados entre backend y frontend, formato de dinero consistente, sin regresiones de seguridad.
-   [ ] **Auditoría de Seguridad:** Ejecutar `owasp-review` sobre la feature y registrar veredicto y `N/A justificados`. Revisar como mínimo: A01/A07 (auth real y control de acceso fuera de alcance; `N/A justificado` salvo filtrado por usuario base y ausencia de IDOR), A02 (sin secretos), A03 (Drizzle parametrizado, sin SQL concatenado), A04/A05 (Zod en frontera y `strictObject`, CORS y límites existentes), A08 (dependencias justificadas y con lockfile), A09 (errores genéricos sin stack ni detalles) y A03/XSS en UI (texto plano de React, sin `dangerouslySetInnerHTML`).
-   [ ] **Definition of Done:** Cumplir el checklist de `AGENTS.md §5` y los comandos específicos de la Sección 1.2.
    -   [ ] `docs/roadmap.md` actualizado con el estado final de la feature.
    -   [ ] Spec sincronizado y Bitácora de Desvíos (Sección 4) actualizada.
-   [ ] **Gestión de Git (Desarrollador):** El manejo de Git (commits, ramas, push) corresponde exclusivamente al desarrollador; los agentes no hacen commits ni push.

----------

4. Bitácora de Desvíos (Registro Vivo)

-   **[Sin registros todavía]:** Se añadirán aquí los cambios respecto a la Fase 1 detectados durante la implementación o las pruebas manuales.
