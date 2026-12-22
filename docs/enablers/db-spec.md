# Spec: `db-spec` — Infraestructura de Base de Datos (PostgreSQL + Drizzle ORM)

## 1. Objetivo
Configurar el entorno local de PostgreSQL mediante Docker Compose y establecer la conexión tipada con Drizzle ORM en `/backend`, incluyendo la configuración base de TypeScript necesaria para ejecutar scripts de verificación de base de datos sin adelantar lógica de servidor HTTP (Express).

## 2. Pre-requisitos y Ejecución Manual (Desarrollador)

### 2.1 Antes de invocar al agente (Preparación del entorno)

1. **Inicializar control de versiones en la raíz:**
```bash 
git init 
```
Crear .gitignore en la raíz ignorando node_modules/, .env, .env.* y dist/ (conservando .env.example).

2. Inicializar el paquete /backend:
```bash 
mkdir -p backend
pnpm -C backend init
```
(O entrar a backend/ y ejecutar pnpm init para generar backend/package.json).

### 2.2. Después de auditar los archivos generados por el agente

3. Configurar variables de entorno reales:
```bash 
cp backend/.env.example backend/.env
```

4. Instalar dependencias y levantar PostgreSQL en Docker:
```bash 
pnpm -C backend install
docker compose up -d
```
(Nota: Si usas un contenedor local independiente o docker-compose.yml, verificar que reporte estado healthy antes de continuar).

5. Ejecutar prueba de humo de conectividad:
```bash 
pnpm -C backend db:check
```

## 3. Alcance Técnico y Archivos a Crear/Modificar
 
### 3.1. Raíz del Proyecto (Docker y Variables de Entorno)
- **`docker-compose.yml`**:
  - Utilizar la siguiente configuración base en la raíz del proyecto (leyendo variables directamente desde `./backend/.env`):
```yaml
    services:
        db:
            image: postgres:16-alpine
            container_name: monkflow-db
            restart: unless-stopped
            env_file:
                - ./backend/.env
            ports:
                - "127.0.0.1:5432:5432"
            volumes:
                - postgres_data:/var/lib/postgresql/data
            healthcheck:
                test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
                interval: 5s
                timeout: 5s
                retries: 5

    volumes:
        postgres_data:
```
- backend/.env.example (y backend/.env local ignorado por Git):

    - Definir POSTGRES_USER, POSTGRES_PASSWORD y POSTGRES_DB=monkflow_db (sin DATABASE_URL: en desarrollo la URL se compone en runtime desde estas variables; DATABASE_URL queda como override solo para producción).


### 3.2. Configuración Base de TypeScript en `/backend`
- **`backend/tsconfig.json`**:
  - Base compartida para todo `/backend`, enfocada en esta fase en validar `src/db/**/*.ts` y `drizzle.config.ts`:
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

### 3.3. Dependencias y Scripts en /backend/package.json

- Configurar "type": "module".

- Dependencias de producción: drizzle-orm, pg, dotenv, zod.

- Dependencias de desarrollo: drizzle-kit, @tsconfig/node22, typescript, tsx, @types/node, @types/pg.

- Scripts en backend/package.json:

    - "db:generate": "drizzle-kit generate"

    - "db:migrate": "drizzle-kit migrate"

    - "db:push": "drizzle-kit push"

    - "db:studio": "drizzle-kit studio"

    - "db:check": "tsx src/db/health-check.ts"

### 3.4. Capa de Conexión Drizzle en /backend/src/db/

- backend/drizzle.config.ts:

    - Configurado para dialecto postgresql, apuntando a ./src/db/schema.ts y carpeta de salida ./drizzle, importando `env` desde `./src/config/env.js` y usando `env.databaseUrl`.

- backend/src/config/env.ts:

    - Carga dotenv/config y valida con Zod al arrancar (única fuente de verdad del entorno).

    - Resuelve `databaseUrl` = `DATABASE_URL` si existe; si no, la compone desde `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST` (default `localhost`), `POSTGRES_PORT` (default `5432`) y `POSTGRES_DB`.

    - Exporta el objeto tipado `env`; `src/db/index.ts` y `drizzle.config.ts` consumen `env.databaseUrl`.

- backend/src/db/schema.ts:

    - Archivo inicial limpio con un comentario marcador (sin tablas de dominio todavía, listo para ser importado por el cliente de Drizzle).

- backend/src/db/index.ts:

    - Instancia del Pool de pg usando `env.databaseUrl` proveniente de `../config/env.js` (la resolución y la validación Zod viven en `env.ts`).

    - Exportación de la instancia db = drizzle(pool, { schema }) y del pool para cierres limpios.

- backend/src/db/health-check.ts:

    - Script aislado de verificación que ejecuta una consulta simple (SELECT 1), imprime confirmación en consola, cierra el pool con await pool.end() y termina con código 0 (o 1 si falla).

## 4. Restricciones y Reglas de Implementación

- Sin servidor HTTP aún: No instalar express, cors ni crear src/server.ts o rutas en esta fase (eso pertenece a backend-spec).

- Walking Skeleton genérico: No crear tablas ni lógica de negocio en esta fase.

- Imports ESM estrictos (NodeNext): Todas las importaciones relativas internas deben incluir extensión .js (ej. import { db, pool } from "./index.js").

- Cero any: Mantener tipado estricto en toda la configuración y scripts.

## 5. Criterios de Aceptación (Definition of Done)

- El contenedor monkflow-db levanta sin errores con docker compose up -d y reporta estado healthy.

- Las dependencias en /backend se instalan limpiamente con pnpm install sin conflictos de tipos.

- El comando pnpm -C backend db:check (o pnpm db:check dentro de /backend) ejecuta SELECT 1 contra PostgreSQL y finaliza con código 0.

- git status muestra únicamente los archivos esperados, sin archivos .env reales ni node_modules/ rastreados.

## 6. Auditoría de Seguridad (Security Check)
Antes de dar por cerrada la feature, verificar:
- [ ] A02 — Secretos y Entorno: Sin credenciales reales en código ni en Git. backend/.env y **/node_modules/ están ignorados; solo .env.example se versiona con credenciales placeholder (change_me) para POSTGRES_*, sin DATABASE_URL.

- [ ] A03 — Consultas y Persistencia: Sin concatenación de strings SQL ni tablas de dominio. El único acceso (SELECT 1) es una consulta constante sin interpolación; el cliente Drizzle queda listo para consultas parametrizadas.

- [ ] A04 / A05 — Validación y Exposición de Red: la URL de conexión resuelta (DATABASE_URL o compuesta desde POSTGRES_*) se valida en runtime con Zod en src/config/env.ts. PostgreSQL se publica únicamente en loopback (127.0.0.1:5432).

- [ ] A09 — Manejo de Errores: Los errores de conexión se imprimen solo en consola local sin filtrar credenciales ni la cadena DATABASE_URL. Cierre limpio del pool con pool.end().

