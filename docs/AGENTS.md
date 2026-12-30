# AGENTS.md — Manual de trabajo para agentes

Guía compartida por el equipo de agentes y colaboradores de **MonkFlow**, una app de finanzas personales con identidad minimalista ("monk") e interfaz en español.

## 1. Mapa de documentación (fuente de verdad)

| Documento | Contenido |
| --- | --- |
| `docs/product.md` | Problema, propuesta de valor, perfil de usuario y alcance del MVP |
| `docs/roadmap.md` | Fases, features y estado (`[ ]` pendiente, `[~]` spec documentada, `[x]` implementada y verificada) |
| `docs/stack.md` | Stack técnico y convenciones de código, datos y API |
| `docs/enablers/*.md` | Specs de infraestructura (BD, backend, frontend, design tokens) |
| `docs/features/<feature>/spec.md` | Specs de funcionalidad (cuando existan) |
| `docs/features/_templates/feature-spec-template.md` | Plantilla base para specs de features |

Convención de features: la carpeta vive en `docs/features/<feature-name>/` (kebab-case) con `spec.md`; en `docs/roadmap.md` la feature se nombra en camelCase (p. ej. `<featureName>`) y su estado avanza `[ ]` → `[~]` → `[x]`.

Si `AGENTS.md` y un spec difieren, gana el spec específico; si el spec está desactualizado, se corrige el documento en lugar de improvisar. Cuando una corrección se origine en un desvío durante la implementación, el texto modificado se marca con `*` y se registra en la Bitácora de Desvíos del spec para conservar qué cambió y por qué.

## 2. Estructura del repositorio

- Monorepo desacoplado: `/backend`, `/frontend` y `/docs`; backend y frontend tienen su propio `package.json`.
- `docker-compose.yml` en la raíz levanta PostgreSQL 16 (`monkflow-db`, `127.0.0.1:5432`).
- Puertos en desarrollo: backend Express en `:3000`, frontend Vite en `:5173` (proxy `/api` → `:3000`).
- Equipo de agentes definido en `.opencode/agents/`.

## 3. Reglas no negociables

**Código y tipado**
- Indentación de 4 espacios en todo el repositorio.
- TypeScript estricto: cero `any` y cero supresiones (`@ts-ignore`, `@ts-expect-error` injustificados).
- Backend ESM con `NodeNext`: imports relativos con extensión `.js`.

**Backend**
- Validación en frontera con Zod (middleware `validate(...)`) antes de lógica o persistencia; el middleware deja los datos parseados en `req.body`/`params`/`query`.
- Arquitectura MVC con servicios: middlewares solo para frontera HTTP, reglas de negocio en `src/services/<recurso>.service.ts` y controladores delgados sin acceso directo a `db`.
- Errores de dominio con `DomainError` (`src/errors/domain-error.ts`): los servicios devuelven `null` si no encuentran y lanzan `DomainError` para reglas de negocio (`422`); el controlador mapea `null` a `404` y delega el resto con `next(error)`.
- Endpoints de negocio bajo `/api/<recurso>`.
- Códigos HTTP explícitos: `201` crear, `200` listar/actualizar, `204` eliminar, `400` validación estructural, `404` no encontrado, `422` regla de negocio, `500` genérico sin stack trace, `503` dependencia caída.
- Entorno centralizado en `src/config/env.ts`; sin secretos ni URLs hardcodeadas.

**Datos**
- Dinero y magnitudes con dos decimales (precisión fija, sin flotantes imprecisos).
- Fechas almacenadas en UTC y serializadas como ISO 8601 UTC.

**Frontend**
- Único cliente HTTP: `src/lib/axios.ts`; prohibido `fetch` directo o instancias sueltas de Axios.
- TanStack Query para estado remoto; React Hook Form + Zod para formularios.
- Organización Atomic Design (`atoms/`, `molecules/`, `organisms/`, `templates/`) por capas (`api/`, `hooks/`, `pages/`, `schemas/`).
- Solo design tokens de `docs/enablers/design-tokens-spec.md`: sin paletas por defecto de Tailwind ni valores hexadecimales en componentes.
- Todo texto visible de la UI en español.

**Tests**
- Backend: Vitest + Supertest en `backend/tests/*.test.ts`.
- Frontend: Vitest + React Testing Library sobre jsdom, junto al código (`*.test.tsx`), consultando la UI por rol o texto accesible, no por clases CSS.
- Tests deterministas: sin sleeps, sin red real, sin depender de orden ni datos compartidos.

**Seguridad**
- Sin credenciales en código ni en Git; solo `.env.example` con placeholders.
- Nunca leer archivos `.env` reales.
- Respuestas de error genéricas: sin stack traces, rutas internas ni detalles de conexión.
- SQL siempre parametrizado; validar toda entrada externa.

## 4. Ciclo de trabajo por feature

1. **Definir** la feature en `docs/` (objetivo, alcance, criterio de aceptación) y marcarla `[~]` en el roadmap.
2. **Implementar** respetando la spec y las reglas de la sección 3.
3. **Testear** los cambios (camino feliz y bordes que importan).
4. **Revisar** con ojos frescos contra el objetivo y la spec.
5. **Cerrar** con `[x]` en el roadmap solo cuando build y tests estén en verde.

## 5. Definition of Done

- [ ] `pnpm -C backend build` sin errores de TypeScript.
- [ ] `pnpm -C backend test` en verde.
- [ ] `pnpm -C frontend build` sin errores de TypeScript ni de Vite.
- [ ] `pnpm -C frontend test` en verde.
- [ ] `pnpm -C backend db:check` si el cambio toca base de datos.
- [ ] Auditoría de seguridad del spec (OWASP) revisada.
- [ ] Roadmap actualizado.

## 6. Equipo de agentes

| Agente | Rol |
| --- | --- |
| `orchestrator` | Jefe del equipo. Planifica, reparte el trabajo y comprueba el resultado. No escribe código. |
| `implementer` | Aplica cambios de código en la zona asignada. No escribe tests ni hace commits. |
| `tester` | Escribe y ejecuta tests; solo toca tests. Si un test revela un bug, lo reporta. |
| `reviewer` | Revisa cambios con ojos frescos y clasifica hallazgos como graves o menores. Solo lectura. |

**Flujo habitual:** `implementer` → `tester` → `reviewer`.

- El trabajo se reparte por zona del proyecto: dos agentes nunca trabajan a la vez sobre el mismo archivo.
- Cada encargo incluye objetivo, contexto, archivos permitidos y prohibidos, y qué informe se espera.
- Los subagentes devuelven un informe compacto: archivos tocados, comandos ejecutados, resumen de tests y dudas abiertas.
- Solo los hallazgos graves del reviewer vuelven al implementer; máximo dos vueltas y después se consulta a la persona.
- Nunca se hacen commits ni pushes sin pedido explícito.

## 7. Comandos frecuentes

```bash
# Base de datos
docker compose up -d
pnpm -C backend db:generate
pnpm -C backend db:migrate
pnpm -C backend db:check

# Backend
pnpm -C backend install
pnpm -C backend dev
pnpm -C backend build
pnpm -C backend test

# Frontend
pnpm -C frontend install
pnpm -C frontend dev
pnpm -C frontend build
pnpm -C frontend test
```

## 8. Fuera de alcance actual

Dashboard de resumen, paginación y filtros, autenticación/multiusuario, presupuestos, múltiples monedas, importación de datos y conciliación bancaria. Detalle completo en `docs/product.md`.
