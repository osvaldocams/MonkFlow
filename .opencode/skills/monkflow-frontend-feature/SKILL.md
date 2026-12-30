---
name: monkflow-frontend-feature
description: Implementa o modifica flujos de frontend en MonkFlow con contratos Zod, capa API, hooks de TanStack Query y componentes UI. Use when connecting backend endpoints to React pages, creating query/mutation hooks, forms, loading/empty/error/success states or integrating read-only data into the UI.
---

<!--
Skill específica de MonkFlow. Las notas marcadas como "Específico de MonkFlow"
señalan las partes acopladas al stack (React + Vite + TypeScript + Axios +
TanStack Query + Zod + Tailwind), a Atomic Design, a las capas globales del
proyecto y al sistema de design tokens/UI kit. Al generalizar la skill, revisar
y sustituir esas notas.
-->

# Frontend Feature

## Propósito

Conectar endpoints del backend con la interfaz React de MonkFlow siguiendo las capas globales del proyecto (`schemas/`, `api/`, `hooks/`, `components/`, `pages/`), con contratos validados en runtime, estado remoto en TanStack Query, estados visuales explícitos y UI accesible basada en tokens.

<!-- Específico de MonkFlow: React + Vite + TS + Axios + TanStack Query + Zod + Atomic Design + capas globales. -->

## Cuándo usarla

- Al crear o modificar una página, vista, formulario o flujo de datos que consuma un endpoint del backend.
- Al añadir schemas de contrato, funciones de API, hooks de consulta o mutación.
- Al integrar datos de solo lectura (p. ej. usuario actual, catálogos) en el shell o en una página.
- Al completar un vertical slice que incluye capa de datos y UI.

No usar para escribir tests automatizados (usar `frontend-tests`), para endpoints backend (usar `monkflow-backend-endpoint`) ni para auditoría aislada (usar `owasp-review`).

## Principios

- Lee primero la spec u objetivo, `AGENTS.md`, `docs/stack.md`, `docs/enablers/design-tokens-spec.md`, `docs/enablers/ui-base-spec.md`, el código bajo prueba y los archivos vecinos.
- Respeta la indentación de 4 espacios, TypeScript estricto sin `any` ni supresiones y los imports relativos sin extensión como en el resto del frontend.
- **Cliente HTTP único:** todas las llamadas pasan por `apiClient` (`src/lib/axios.ts`); prohibido usar `fetch` directamente o crear instancias sueltas de Axios.
- **Cliente HTTP tipado:** los errores de red y servidor se normalizan con `ApiError` (`src/lib/axios.ts`); usa su `message` seguro, su `status` y sus `issues` de validación sin exponer stack traces ni detalles internos.
- **Contratos en runtime:** define los schemas con Zod y los tipos inferidos (`z.infer`); valida con `.parse(...)` la respuesta externa en la capa API.
- **Separación de capas:** `schemas/` define contratos; `api/` ejecuta peticiones tipadas; `hooks/` gestiona estado remoto con TanStack Query; `pages/` orquesta; los componentes de `components/` reciben datos y callbacks por props puras.
- **UI y accesibilidad:** usa solo tokens de `docs/enablers/design-tokens-spec.md` (sin paletas por defecto de Tailwind ni hexadecimales), reutiliza el UI kit existente (`Badge`, `Spinner`, `IconButton`, `Logo`), todo texto visible en español y toda interacción con foco visible y semántica accesible.
- **Estados explícitos:** toda vista remota cubre `loading`, `empty`, `error` y `success` cuando apliquen.
- **No tocar tests:** el implementer no modifica `tests/`, `*.test.*` ni `*.spec.*`; el tester es su dueño.
- **Git y shell:** nunca hagas commit ni push. Ejecuta typecheck/lint/build del frontend y tests existentes como sanidad. Si un flujo con formulario lo requiere y faltan `react-hook-form` o `@hookform/resolvers`, instálalos con el gestor del proyecto antes de implementarlo.

## Proceso

1. **Delimitar el trabajo:** identifica el recurso, los endpoints, la zona asignada y los archivos permitidos. Revisa el código vecino y los componentes reutilizables.
2. **Contrato (`src/schemas/<recurso>.schemas.ts`):** define y exporta los schemas Zod y tipos inferidos para payloads de entrada y respuestas del backend.
3. **Capa API (`src/api/<recurso>.api.ts`):** implementa funciones tipadas (`fetch...`, `get...`, `create...`, `update...`, `delete...`) usando `apiClient` y validando la respuesta con Zod.

<!-- Específico de MonkFlow: apiClient en src/lib/axios.ts, Zod y respuestas tipadas. -->

4. **Hooks (`src/hooks/use<Recurso>*.ts`):**
    - Consultas con `useQuery` y una `queryKey` consistente (`["<recurso>"]` o la convención existente).
    - Mutaciones con `useMutation`; en `onSuccess` invalida todas las query keys afectadas, no solo el recurso principal si la mutación impacta otros (p. ej. saldos, resúmenes o listados relacionados).
    - Evita actualizaciones optimistas en datos financieros o agregados salvo que la spec lo pida explícitamente.
    - En flujos de solo lectura, implementa únicamente los hooks de consulta necesarios.

5. **Componentes y páginas (`src/components/` y `src/pages/`):**
    - Mantén los componentes de `atoms/` y `molecules/` como presentacionales puros con props tipadas.
    - Orquesta el estado remoto en `pages/` y maneja explícitamente `loading`, `empty`, `error` y `success`.
    - Para errores, muestra mensajes controlados en español usando la información segura de `ApiError`; no muestres stack traces ni detalles técnicos.
    - En flujos de solo lectura, muestra la información y sus estados sin añadir mutaciones ni formularios innecesarios.

<!-- Específico de MonkFlow: Atomic Design, UI kit base y design tokens. -->

6. **Formularios (solo si el flujo lo requiere):**
    - Verifica si el proyecto ya tiene `react-hook-form` y `@hookform/resolvers`; si faltan, instálalos con el gestor del proyecto.
    - Usa React Hook Form con resolver de Zod, errores de campo claros, estado de envío (`isPending`) deshabilitando el submit cuando corresponda y mensajes en español.
    - Mapea los `issues` de `ApiError` a los errores de campo cuando la respuesta del backend lo permita.

7. **Navegación (si aplica):** registra la ruta en `App.tsx` y la entrada de navegación en `AppNavigation` solo si la feature lo requiere.

<!-- Específico de MonkFlow: React Router, App.tsx y AppNavigation. -->

8. **Verificar:** ejecuta typecheck/lint/build del frontend y los tests existentes como sanidad. Reporta solo resultados reales.

9. **Cerrar e informar:** resume archivos tocados, comandos ejecutados, riesgos, dudas y pendientes. Si falta información o hay una restricción no prevista, detente y repórtalo.

## Checklist

- Todo acceso HTTP pasa por `apiClient`; sin `fetch` directo ni instancias sueltas.
- Respuestas externas validadas con Zod; tipos inferidos sin `any`.
- Errores normalizados con `ApiError` y mensajes de UI seguros y en español.
- `queryKey` consistente y mutaciones invalidando todas las claves afectadas.
- Estados `loading`, `empty`, `error` y `success` cubiertos según el flujo.
- Componentes presentacionales puros; estado remoto en hooks/páginas.
- Formularios con React Hook Form + Zod resolver solo si aplica; dependencias verificadas o instaladas.
- UI con tokens de diseño, sin paletas por defecto ni hexadecimales.
- Accesibilidad: roles, labels, foco visible, área táctil y contraste según tokens; color no como único indicador.
- Todo texto visible en español.
- Fechas mostradas en formato legible a partir de ISO UTC; montos y cifras con la precisión del proyecto y `tabular-nums`.
- Tests automatizados no modificados por el implementer.
- Reporte final compacto completado.

## Reglas

- Solo toca los archivos permitidos en el encargo; si un cambio exige otra zona, repórtalo en vez de ampliar por tu cuenta.
- No uses `fetch` directo ni instancias sueltas de Axios.
- No dupliques schemas o tipos que ya existan; reutiliza los vecinos y el UI kit.
- No modifiques tests automatizados (`tests/`, `*.test.*`, `*.spec.*`): el tester es su dueño.
- No hagas commit ni push.
- No inventes comandos, resultados ni archivos del proyecto; si el entorno falla, repórtalo como bloqueo.

## Formato de reporte

```markdown
## Resultado
- Objetivo: ...
- Estado: hecho | parcial | bloqueado

## Archivos
- ruta: qué cambió (una línea)

## Verificación
- comandos ejecutados y su resultado

## Riesgos y dudas
- ...

## Fuera de alcance / pendiente
- ...
```
