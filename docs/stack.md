# Stack Técnico y Convenciones — MonkFlow

## 1. Arquitectura General
- **Estructura:** Monorepo desacoplado con `/backend`, `/frontend` y `/docs`; cada parte gestiona su propio `package.json` (se detallará en las specs de cada parte).
- **Puertos en desarrollo local:**
  - Backend (Express API): `http://localhost:3000`
  - Frontend (Vite dev server): `http://localhost:5173` (con proxy `/api` → `:3000`).
- **Base de datos local:** PostgreSQL `16-alpine` en Docker (`docker-compose.yml`), desacoplado de la aplicación para facilitar el salto a un servicio gestionado en producción (p. ej. Neon) únicamente cambiando `DATABASE_URL`.

## 2. Backend (`/backend`)
- **Runtime y lenguaje:** Node.js + Express + TypeScript con resolución `NodeNext` (extensiones `.js` obligatorias en imports relativos).
- **ORM y BD:** Drizzle ORM + `pg` (`postgres` / `node-postgres`) con migraciones versionadas (`pnpm db:generate` + `pnpm db:migrate`).
- **Capas (MVC + servicios):** Los middlewares solo cubren concerns HTTP de frontera (validación, autenticación, autorización/usuario actual). Las reglas de negocio, transacciones y acceso a datos viven en `src/services/<recurso>.service.ts`; los controladores son adaptadores HTTP delgados y no acceden directamente a `db` ni a tablas.
- **Validación en frontera:** Zod para `body`, `params` y `query` mediante middleware genérico `validate(...)` antes de ejecutar lógica o persistencia. El middleware reemplaza `req.body`, `req.params` o `req.query` con los datos parseados (defaults, coercion y transformaciones aplicadas) antes de llegar al controlador.
- **Errores de dominio:** Los servicios devuelven `null` cuando un recurso no existe y lanzan `DomainError` para reglas de negocio (`422` por defecto). El controlador responde `404` ante `null`; `error-handler.ts` traduce `DomainError` a su código HTTP sin stack traces ni detalles internos.
- **Configuración y entorno:** Lectura centralizada en `src/config/env.ts` (cargado con `dotenv/config` y validado con Zod al arrancar; resuelve `databaseUrl` desde `DATABASE_URL` o compuesta de `POSTGRES_*`; sin secretos ni URLs hardcodeadas).
- **Testing automatizado:** `Vitest` + `Supertest` para pruebas de integración sobre los endpoints HTTP (`backend/tests/*.test.ts`), complementado con archivos declarativos `.http` en `backend/http/` para exploración manual con Kulala.

## 3. Frontend (`/frontend`)
- **Core:** React + Vite + TypeScript estricto.
- **Ruteo:** React Router (`react-router-dom`).
- **Estilos:** Tailwind CSS v4.
- **Iconos:** `lucide-react` (el logo es SVG propio).
- **Comunicación y estado servidor:** Axios centralizado en `src/lib/axios.ts` (sin `fetch` directo ni URLs absolutas) + TanStack Query para caché, estados (`loading`, `empty`, `error`, `success`) e invalidación reactiva. Los errores HTTP se normalizan con `ApiError` (mensaje seguro, `status` e `issues` de validación) sin exponer stack traces ni detalles internos.
- **Formularios:** React Hook Form + Zod resolver.
- **Testing:** `Vitest` + `React Testing Library` (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`) sobre `jsdom` para componentes, hooks y flujos de UI; los tests viven junto al código (`*.test.tsx`) y consultan la UI por rol o texto accesible, no por clases CSS.
- **Organización UI:** Atomic Design (`components/atoms/`, `components/molecules/`, `components/organisms/`, `components/templates/`) organizado por capas (`api/`, `hooks/`, `pages/`, `schemas/`); los módulos por feature (`src/features/<recurso>/`) se incorporan con las funcionalidades de negocio.

## 4. Convenciones de Datos y API
- **Prefijo base:** Todos los endpoints de negocio se montan bajo `/api/<recurso>`.
- **Fechas:** Almacenadas en UTC (`timestamp with time zone`) y serializadas en JSON como ISO 8601 UTC.
- **Dinero y magnitudes:** se almacenan y validan con **dos decimales** (precisión fija, sin flotantes imprecisos); la UI se encarga del formateo legible.
- **Códigos HTTP explícitos:**
  - `201 Created` al crear.
  - `200 OK` al listar o actualizar.
  - `204 No Content` al eliminar.
  - `400 Bad Request` en errores de validación estructural (Zod).
  - `404 Not Found` cuando el registro no existe.
  - `422 Unprocessable Entity` (o `400` acordado en el spec) en violaciones de reglas de negocios.
  - `500 Internal Server Error` en errores no controlados (respuesta genérica, sin stack traces ni detalles internos).
  - `503 Service Unavailable` cuando una dependencia (p. ej. la base de datos) no está disponible.

## 5. Convenciones de Código y Calidad
- **Indentación y formato:** 4 espacios en todo el repositorio.
- **Tipado:** Cero `any` y cero supresiones (`@ts-ignore`, `@ts-expect-error` injustificados).
- **Comentarios:** Concisos y claros para explicar intención o separadores visuales de sección cuando aporten legibilidad.


