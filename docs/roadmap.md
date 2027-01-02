# Roadmap de Desarrollo — MonkFlow

Documento vivo de fases y features del proyecto. La unidad de trabajo es la **feature**: se define (objetivo, alcance, criterio de aceptación) antes de implementarse y se marca al completarse.

- Producto y alcance: `docs/product.md`
- Stack y convenciones: `docs/stack.md`
- Specs detalladas: `docs/enablers/` (infraestructura) y `docs/features/<feature_name>/spec.md` (funcionalidad)

## Leyenda de estado

- `[ ]` Pendiente
- `[~]` Spec documentada (sin implementar)
- `[x]` Implementada y verificada (build + tests en verde)

---

## Fase 0 — Enablers (walking skeleton técnico)

**Objetivo:** dejar el flujo end-to-end (UI → API → PostgreSQL) funcionando y verificable, sin lógica de negocio todavía.

| Feature | Spec | Estado |
| --- | --- | --- |
| Infra de base de datos (PostgreSQL + Drizzle) | `docs/enablers/db-spec.md` | `[x]` |
| Servidor Express + `/api/health` + testing | `docs/enablers/backend-spec.md` | `[x]` |
| SPA React + Axios + consumo de `/api/health` | `docs/enablers/frontend-spec.md` | `[x]` |

**Criterio de cierre:** `GET /api/health` responde `200` con `database: connected`, la UI lo muestra en `http://localhost:5173` y los build/tests de backend y frontend pasan.

### Etapa 2 — Identidad visual y UI base

> Se aborda después de completar los 3 enablers iniciales, y antes de la primera feature. El UI base se construye sobre los design tokens.

**Objetivo:** definir las especificaciones de identidad visual del proyecto (paleta, tipografía, espaciado y demás tokens) y la base de UI transversal (app shell con header, sidebar de navegación y atoms mínimos como Badge, Spinner, Button o EmptyState) para evitar reescrituras y adaptaciones en las features posteriores.

| Enabler | Spec | Estado |
| --- | --- | --- |
| Design tokens (identidad visual) | `docs/enablers/design-tokens-spec.md` | `[x]` |
| UI base (app shell + atoms transversales) | `docs/enablers/ui-base-spec.md` | `[x]` |

---

## Fase 1 — MVP núcleo

**Objetivo:** cubrir el alcance del MVP descrito en `docs/product.md` (cuentas, movimientos y etiquetas), feature by feature.

### 1.1 userSeed

- **Objetivo:** disponer de un usuario base persistido y consumido por el shell para evitar fricciones al integrar la futura autenticación.
- **Alcance:** tabla `users` mínima (`id`, `name`, timestamps), seed idempotente, `GET /api/users/me` y consumo en `AppShell`. Sin auth, CRUD ni páginas nuevas.
- **Criterio de aceptación:** `db:migrate` + `db:seed` dejan un único usuario base; `GET /api/users/me` responde `200` (y `404` sin seed); el `AppShell` muestra el nombre real con estados de carga/error; builds y tests en verde.
- **Spec:** `docs/features/user-seed/spec.md`
- **Estado:** `[x]`

### 1.2 accounts

- **Objetivo:** gestionar el catálogo de cuentas financieras del usuario base (banco o efectivo) con saldo inicial, listado, detalle, renombrado y eliminación, dejando la base para que Movements actualice balances y relacione movimientos.
- **Alcance:** tabla `accounts` ligada al usuario base (`kind` bank/cash, `balance` decimal con dos decimales y saldos negativos admitidos), migración, CRUD `/api/accounts` (POST, GET all, GET by id, PATCH solo de nombre y DELETE sin regla de movimientos aún), subsección "Cuentas" en `/configuracion` con formulario, lista, detalle, edición y confirmación de borrado, y tests. Sin Movements, paginación, auth ni moneda específica (formato genérico `$1,234.56`).
- **Criterio de aceptación:** migración aplicada; los 5 endpoints responden según contrato (incluida normalización de balance, rechazo de campos extra en PATCH y array plano en el listado); la UI de Configuración permite crear, listar, ver detalle, renombrar y eliminar cuentas con estados de carga/error/vacío/éxito; builds, tests y `db:check` en verde.
- **Spec:** `docs/features/accounts/spec.md`
- **Estado:** `[~]`

> Resto de features de la Fase 1 pendiente de desglose. Cada feature se añadirá cuando se defina.

<!--
Plantilla para nuevas features:

### 1.x <Nombre de la feature>
- **Objetivo:**
- **Alcance:**
- **Criterio de aceptación:**
- **Spec:** `docs/features/<feature_name>/spec.md`
- **Estado:** `[ ]`
-->
