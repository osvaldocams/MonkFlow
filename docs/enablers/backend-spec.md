# Spec: `backend-spec` — Servidor Express, Arquitectura MVC, Health Check y Testing

## 1. Objetivo
Configurar el servidor backend en `/backend` utilizando TypeScript estricto (`@tsconfig/node22` + `NodeNext`), Express con arquitectura MVC limpia, validación base con Zod, un endpoint `/api/health` que verifique conectividad real con PostgreSQL y la base de pruebas de integración con **Vitest + Supertest**.

## 2. Pre-requisitos (Ejecutados previamente) y Ejecución Manual (Desarrollador)

### 2.1. Antes de invocar al agente (Pre-requisitos)
- `db-spec` completado y operativo (`monkflow-db` activo en `127.0.0.1:5432` y `pnpm -C backend db:check` pasando con código `0`).
- Carpeta `/backend` con `package.json`, `tsconfig.json` y `src/db/` existentes.

### 2.2. Después de auditar los archivos generados por el agente
1. **Sincronizar variables de entorno en `backend/.env` y `backend/.env.example`:**
   - Asegurar que ambos incluyan `PORT=3000` y `CORS_ORIGIN=http://localhost:5173` (junto con los `POSTGRES_*` ya definidos en db-spec; la URL de conexión se compone en `env.ts`).
2. **Instalar dependencias y actualizar `pnpm-lock.yaml`:**
   ```bash
   pnpm -C backend install
   ```
3. **Verificar compilación estricta de TypeScript (NodeNext)**:
    ```bash
    pnpm -C backend build
    ```
4. **Ejecutar pruebas de integración base (Vitest + Supertest)**:
    ```bash
    pnpm -C backend test
    ```
    - Caso feliz (200 OK): GET /api/health responde { "status": "ok", "database": "connected", "timestamp": "..." }.
    - Resiliencia ante caída de BD (503 Service Unavailable): Con la BD no disponible (o mock/fallo controlado en test de aislamiento), GET /api/health responde 503 sin tumbar el proceso.
5. **Levantar el servidor de desarrollo (opcional para verificación manual)**:
    ```bash
    pnpm -C backend dev
    ```
6. **Exploración manual de endpoints (opcional)**: con el servidor levantado, ejecutar `backend/http/health.http` desde Kulala para probar `GET /api/health` (200 con la BD activa; 503 deteniendo `monkflow-db`).

## 3. Alcance Técnico y Archivos a Crear/Modificar

### 3.1 Configuración de TypeScript y Scripts (backend/)
- backend/tsconfig.json (verificar compatibilidad con db-spec):
    ```json
    {
    "extends": "@tsconfig/node22/tsconfig.json",
    "compilerOptions": {
        "outDir": "./dist",
        "rootDir": "./src",
        "strict": true,
        "noUncheckedIndexedAccess": true,
        "skipLibCheck": true,
        "module": "NodeNext",
        "moduleResolution": "NodeNext"
    },
    "include": ["src/**/*.ts"]
}
    ```
- backend/package.json:
    - Mantener "type": "module" y "main": "dist/index.js".
    - Dependencias de producción adicionales: express, cors (conservando drizzle-orm, pg, dotenv, zod).
    - Dependencias de desarrollo adicionales: @types/express, @types/cors, vitest, supertest, @types/supertest (conservando drizzle-kit, @tsconfig/node22, typescript, tsx, @types/node, @types/pg).
    - Scripts a añadir:
        - "dev": "tsx --watch src/index.ts"
        - "build": "tsc"
        - "start": "node dist/index.js"
        - "test": "vitest run"

### 3.2 Estructura de Carpetas MVC y Tests en backend/
```
backend/
├── http/
│   └── health.http
├── vitest.config.ts
├── tests/
│   └── health.test.ts
└── src/
    ├── config/
    │   └── env.ts
    ├── controllers/
    │   └── health.controller.ts
    ├── db/
    │   ├── index.ts      (existente de db-spec)
    │   └── schema.ts     (existente de db-spec)
    ├── middlewares/
    │   ├── error-handler.ts
    │   └── validate.ts
    ├── routes/
    │   └── index.ts
    ├── server.ts
    └── index.ts
```

### 3.3 Detalle de Archivos a Implementar

1. backend/src/config/env.ts: Carga dotenv/config y valida variables al arrancar con Zod (PORT por defecto 3000, CORS_ORIGIN por defecto http://localhost:5173, NODE_ENV por defecto "development"). Resuelve `databaseUrl` = `DATABASE_URL` si existe; si no, compuesta desde `POSTGRES_*` (única fuente de verdad). Exporta el objeto tipado env, consumido por `src/db/index.ts` y `drizzle.config.ts`.

2. backend/src/middlewares/validate.ts: Middleware genérico reutilizable que recibe un esquema Zod para validar req.body, req.params o req.query y responde 400 Bad Request con formato estructurado si falla.

3. backend/src/middlewares/error-handler.ts: Middleware global de errores de Express (4 parámetros: err, req, res, next). Captura ZodError (400) y errores no controlados (500), devolviendo JSON consistente sin filtrar stack traces ni detalles internos.

4. backend/src/controllers/health.controller.ts: getHealth ejecuta SELECT 1 vía db (../db/index.js). Responde 200 OK con { status: "ok", database: "connected", timestamp: new Date().toISOString() }, o 503 Service Unavailable ({ status: "error", database: "disconnected", timestamp: new Date().toISOString() }) si falla la consulta.

5. backend/src/routes/index.ts: Crea el Router() de Express, registra router.get("/health", getHealth) y exporta router por defecto.

6. backend/src/server.ts: Instancia express(), configura cors({ origin: env.CORS_ORIGIN }) y express.json({ limit: "100kb" }), monta /api, registra errorHandler al final y exporta server por defecto (sin llamar a .listen()).

7. backend/src/index.ts: Importa server y env (con .js), inicia la escucha en env.PORT (3000) y muestra el mensaje de arranque.

8. backend/vitest.config.ts y backend/tests/health.test.ts: Configuración base de Vitest y prueba de integración con Supertest contra server verificando 200 OK en GET /api/health y el manejo controlado de 503 ante fallo de BD.

9. backend/http/health.http: Archivo declarativo para exploración manual con Kulala. Incluye `GET http://localhost:3000/api/health` (caso 200 OK) y un comentario para repetirlo con `monkflow-db` detenido (caso 503). No contiene secretos ni credenciales.

## 4. Restricciones y Reglas de Implementación
- Imports ESM estrictos (NodeNext): Todas las importaciones relativas internas deben llevar extensión .js (ej. import server from "./server.js").

- Walking Skeleton genérico: No incluir rutas, controladores ni tests de features en esta fase.

- Tipado estricto y estilo: Cero any, 4 espacios de indentación y tipos explícitos de Express (Request, Response, NextFunction).

## 5. Criterios de Aceptación (Definition of Done)
- [x] pnpm -C backend build compila a backend/dist/ sin errores de TypeScript.

- [x] pnpm -C backend test ejecuta backend/tests/health.test.ts en verde.

- [x] pnpm -C backend dev levanta el servidor en el puerto 3000 sin errores.

- [x] GET /api/health devuelve 200 OK con "database": "connected" y 503 controlado ante fallo de BD sin tumbar Node.

## 6. Auditoría de Seguridad (Criterios OWASP)
Antes de dar por cerrada la implementación, verificar:
- [x] A02 — Secretos y Entorno: Ninguna credencial, cadena de conexión real ni valor sensible quedó hardcodeado en el código ni rastreado en git status (solo .env.example).
- [x] A03 — Consultas y Persistencia: El chequeo de salud usa consulta constante/parametrizada (SELECT 1) vía Drizzle/SQL sin concatenación de strings ni exposición de detalles de conexión.
- [x] A04 / A05 — Validación, Payload y CORS: Variables de entorno (env.ts) y cargas externas (validate.ts) validadas en runtime con Zod; límite de body JSON configurado en Express y CORS restringido a env.CORS_ORIGIN.
- [x] A09 — Manejo de Errores y Logging: error-handler.ts y la respuesta 503 de /api/health no filtran stack traces, err.message del driver ni datos de conexión (host/puerto/credenciales)

