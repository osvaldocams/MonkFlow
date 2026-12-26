# Spec: `frontend-spec` — SPA React + Vite, Axios, Atomic Design y Conexión End-to-End

## 1. Objetivo
Configurar la aplicación cliente en `/frontend` con React, TypeScript estricto, Vite (con proxy hacia `/api`), Tailwind CSS, React Router, TanStack Query y una instancia centralizada de **Axios** bajo una arquitectura Atomic Design limpia, consumiendo el endpoint `GET /api/health` para cerrar y verificar el *walking skeleton* completo de **MonkFlow**.

## 2. Pre-requisitos y Ejecución Manual (Desarrollador)

### 2.1. Antes de invocar al agente (Preparación del entorno)
- `db-spec` y `backend-spec` completados y operativos (`GET http://localhost:3000/api/health` respondiendo `200 OK` con `"database": "connected"`).
- Crear la carpeta `/frontend` con plantilla Vite + TypeScript:
    ```bash
    pnpm create vite frontend --template react-ts
    ```
- Limpiar archivos iniciales innecesarios de la plantilla base dentro de `frontend/src/`:
  - Eliminar `frontend/src/assets/` y `frontend/src/App.css`.
  - Limpiar/vaciar el contenido inicial de `frontend/src/App.tsx` y `frontend/src/index.css` para que el agente los construya desde cero según la spec.
  - Configurar Prettier con indentación de 4 espacios (`stack.md`): crear `frontend/.prettierrc` con `{ "tabWidth": 4, "useTabs": false }` y añadir `prettier` a las devDependencies del frontend.

### 2.2. Después de auditar los archivos generados por el agente
1. **Configurar variables de entorno locales:**
  - Crear `frontend/.env` a partir de `frontend/.env.example` definiendo `VITE_API_BASE_URL=/api` (verificando que `frontend/.env` quede ignorado por Git).
2. **Instalar dependencias y actualizar lockfile:**
    ```bash
    pnpm -C frontend install
    ```
3. **Verificar compilación estricta y empaquetado con Vite:**
    ```bash
    pnpm -C frontend build
    ```
4. **Levantar el servidor de desarrollo del frontend:**
    ```bash
    pnpm -C frontend dev
    ```
    *(Manteniendo activos PostgreSQL en Docker y el backend en `:3000`).*
5. **Verificar conexión end-to-end en el navegador (`http://localhost:5173`):**
  - **Estado conectado (`200 OK`):** Confirmar que `MonkFlow` cargue y muestre el estado de API y base de datos conectado vía proxy `/api/health`.
  - **Estado de error controlado:** Detener temporalmente el backend o la base de datos y comprobar que la UI transicione al estado de error visual sin romperse ni dejar errores no capturados en consola; luego restablecer los servicios.

## 3. Alcance Técnico y Archivos a Crear/Modificar

### 3.1. Configuración Base, Proxy de Vite y Dependencias (`frontend/`)
- **`frontend/package.json`**:
  - **Dependencias de producción:** `react`, `react-dom`, `react-router-dom`, `@tanstack/react-query`, `axios`, `zod`.
  - **Dependencias de desarrollo:** `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss` (v4), `@tailwindcss/vite`, `@types/react`, `@types/react-dom`.
- **`frontend/tsconfig.app.json` (o `tsconfig.json`)**:
  - Verificar `"strict": true` y `"noUncheckedIndexedAccess": true`.
- **`frontend/vite.config.ts`**:
  - Configurar el servidor de desarrollo en puerto `5173` y un proxy para `/api` apuntando a `http://localhost:3000` (`changeOrigin: true`), permitiendo que las peticiones de Axios hacia `/api/*` se redirijan al backend sin fricciones de origen en desarrollo.
- **`frontend/.env.example`** (y `frontend/.env` local ignorado por Git):
  - Definir `VITE_API_BASE_URL=/api`.

### 3.2. Estructura de Carpetas Atomic Design en `frontend/src/`
```text
frontend/
├── index.html
├── vitest.config.ts
└── src/
    ├── api/
    │   └── health.api.ts
    ├── components/
    │   ├── atoms/
    │   │   ├── Badge.tsx
    │   │   └── Spinner.tsx
    │   ├── molecules/
    │   │   └── SystemStatusCard.tsx
    │   ├── organisms/
    │   │   └── Header.tsx
    │   └── templates/
    │       └── MainLayout.tsx
    ├── hooks/
    │   └── useHealthQuery.ts
    ├── lib/
    │   └── axios.ts
    ├── pages/
    │   ├── HomePage.test.tsx
    │   └── HomePage.tsx
    ├── schemas/
    │   └── health.schemas.ts
    ├── App.tsx
    ├── main.tsx
    └── index.css
```

### 3.3. Detalle de Archivos a Implementar

1. frontend/index.html y frontend/src/index.css:
    - Actualizar título de página a MonkFlow.
    - Configurar Tailwind v4 (`@import "tailwindcss";`) en src/index.css estableciendo la siguiente Guía de Estilos Base para el walking skeleton:
        - Estética general: Minimalista, limpia y de alto contraste, pensada para lectura rápida
        - Paleta base:
            - Fondo principal (body): tono neutro claro (bg-slate-50) con texto principal oscuro (text-slate-800).
            - Superficies/tarjetas: fondo blanco (bg-white), borde sutil (border border-slate-200) y esquinas suavizadas (rounded-xl).
            - Texto secundario / etiquetas: tonos medios (text-slate-500 / text-slate-600).

        - Colores semánticos de estado (para Badge y alertas):
            - success: fondo suave verde (bg-emerald-50), texto (text-emerald-700), borde (border-emerald-200).
            - warning: fondo suave ámbar (bg-amber-50), texto (text-amber-700), borde (border-amber-200).
            - error: fondo suave rojo (bg-red-50), texto (text-red-700), borde (border-red-200).

        - Layout y tipografía: Contenedor principal centrado con ancho máximo acotado (max-w-3xl mx-auto px-4), tipografía sans-serif limpia con números tabulares (tabular-nums) para valores, medidas y fechas.

        - Nota: identidad visual provisional ("burbuja") para el walking skeleton; no representa la identidad final del producto (ver product.md). REEMPLAZADA: los design tokens de `docs/enablers/design-tokens-spec.md` (implementados en la Etapa 2) son la fuente de verdad visual y esta guía queda obsoleta.

2. frontend/src/lib/axios.ts:
    - Crear y exportar la instancia centralizada apiClient = axios.create(...) con:
        - baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api"
        - timeout: 5000
        - headers: { "Content-Type": "application/json", Accept: "application/json" }
    - Configurar un interceptor de respuesta limpio que normalice errores de Axios en instancias estándar de Error con mensajes controlados, sin exponer detalles técnicos crudos.

3. frontend/src/schemas/health.schemas.ts:
    - Definir el esquema Zod healthResponseSchema (status: z.literal("ok"), database: z.literal("connected"), timestamp: z.string()) y exportar el tipo inferido HealthResponse.

4. frontend/src/api/health.api.ts:
    - Función fetchHealth(): Promise<HealthResponse> que realiza apiClient.get("/health") y valida response.data en runtime mediante healthResponseSchema.parse(...).

5. frontend/src/hooks/useHealthQuery.ts:
    - Hook useHealthQuery con useQuery de TanStack Query (queryKey: ["health"], queryFn: fetchHealth, retry: 1).

6. Componentes Atomic Design (frontend/src/components/):
    - atoms/Badge.tsx: Indicador visual de estado con variantes semánticas (success, warning, error).
    - atoms/Spinner.tsx: Indicador ligero de carga accesible (role="status").
    - molecules/SystemStatusCard.tsx: Tarjeta limpia que muestra el estado de la API y de la base de datos recibidos por props (sin lógica de fetching directa).
    - organisms/Header.tsx: Barra superior minimalista con el nombre MonkFlow y subtítulo descriptivo.
    - templates/MainLayout.tsx: Estructura base de página centrada que renderiza Header y el contenedor main para children.

7. frontend/src/pages/HomePage.tsx:
    - Consume useHealthQuery() y renderiza MainLayout + SystemStatusCard, manejando explícitamente los tres estados: carga (Spinner), error de conexión (Badge de error sin mostrar stack traces) y conexión exitosa (Badge verde con estado de API y DB).

8. frontend/src/App.tsx y frontend/src/main.tsx:
    - main.tsx: Envuelve <App /> con QueryClientProvider (instancia configurada de QueryClient).
    - App.tsx: Configura BrowserRouter y Routes con ruta / apuntando a <HomePage />.

9. frontend/vitest.config.ts y frontend/src/pages/HomePage.test.tsx:
    - Configuración base de Vitest (entorno `jsdom` + setup de `@testing-library/jest-dom`).
    - Prueba de humo con `@testing-library/react` que mockea `useHealthQuery` para verificar los estados de carga (Spinner), éxito (Badge verde) y error (Badge de error) de HomePage.
    - Requiere como devDependencies: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`.

## 4. Restricciones y Reglas de implementación

- Walking Skeleton genérico: No crear formularios, listados ni componentes de features en esta fase.
- Cliente HTTP único: Todas las llamadas al backend deben pasar por src/lib/axios.ts; prohibido usar fetch directo o crear instancias sueltas de axios en componentes o hooks.
- Separación de responsabilidades (Atomic Design): Los átomos y moléculas deben ser componentes puros orientados a presentación (props); el estado remoto vive exclusivamente en hooks/ y se orquesta en pages/.
- Tipado estricto: Cero uso de any; validar contratos externos de API con Zod.
- Formularios: React Hook Form + Zod resolver (`stack.md`) se incorporan en la fase de formularios; el walking skeleton no los incluye.
- Idioma de la interfaz: Todo el texto visible de la UI en español (`product.md`).
- Ejecución manual: El agente crea/modifica archivos; el desarrollador ejecuta `pnpm -C frontend install`, `pnpm -C frontend dev` y `pnpm -C frontend build`.

## 5. Criterios de Aceptación (Definition of Done)

- pnpm -C frontend build compila sin errores de TypeScript ni de empaquetado con Vite.
- Con el backend y PostgreSQL encendidos, abrir http://localhost:5173 muestra la interfaz de MonkFlow con el indicador de API y base de datos en estado conectado (200 OK vía proxy /api/health).
- Si se detiene el backend o PostgreSQL, el interceptor de src/lib/axios.ts y useHealthQuery transicionan limpiamente la UI al estado de error visual sin romper la aplicación ni dejar errores no capturados en consola.

## 6. Auditoría de Seguridad (Criterios OWASP)

- [ ] A02 — Cryptographic & Secrets Failures: Ninguna clave privada ni URL sensible quedó hardcodeada; recordar que cualquier variable con prefijo VITE_ es pública en el bundle del cliente.
- [ ] A03 — Injection (XSS): Todos los datos dinámicos (status, database, timestamp) se renderizan como texto plano en JSX sin uso de dangerouslySetInnerHTML.
- [ ] A04 / A05 — Insecure Design & Security Misconfiguration: La respuesta externa de /api/health se valida en runtime con Zod (healthResponseSchema) antes de renderizarse; src/lib/axios.ts tiene timeout definido, withCredentials desactivado mientras no haya cookies de sesión y el proxy en vite.config.ts apunta únicamente a http://localhost:3000 en desarrollo.
- [ ] A09 — Security Logging & Error Handling: El interceptor de Axios y HomePage.tsx muestran mensajes amigables y genéricos ante fallos, sin exponer rutas internas del servidor, stack traces ni detalles técnicos de red.

