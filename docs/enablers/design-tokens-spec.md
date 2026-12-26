# Enabler: Design Tokens (Tailwind v4)

## 1. Objetivo y alcance
Establecer la base visual mínima de MonkFlow: claridad,
sobriedad, espacio generoso y contraste suave.

- Incluye: tokens semánticos en light mode, tipografía, espaciado, layout responsive, estados de interacción, accesibilidad, radios y reglas de uso.
- Excluye: dark mode activo, selector de tema, iconos y componentes de negocio.

## 2. Arquitectura CSS (Tailwind v4)
- Archivo único con tokens: `src/index.css`, escrito después de `@import "tailwindcss";`.
- Colores: declarar valores crudos en `:root` (p. ej. `--surface-base`) y exponerlos como tokens de tema con `@theme inline` (p. ej. `--color-surface-base: var(--surface-base)`), para permitir un futuro bloque de dark mode sin renombrar clases ni utilidades.
- Tipografía, espaciado y radios: se declaran directamente en `@theme` usando los namespaces de Tailwind (`--font-*`, `--text-*`, `--font-weight-*`, `--spacing`, `--container-*`, `--radius-*`).
- Movimiento: `--ease-standard` se declara en `@theme` (namespace `--ease-*`); las duraciones (`--duration-fast`, `--duration-base`) quedan como variables crudas reutilizables.

## 3. Tokens semánticos de color (Light mode)

| Crudo (`:root`) | Tema (`@theme inline`) | Valor inicial | Clase Tailwind | Uso |
|---|---|---|---|---|
| `--surface-base` | `--color-surface-base` | `#F6F4EF` | `bg-surface-base` | Lienzo principal |
| `--surface-raised` | `--color-surface-raised` | `#FCFBF8` | `bg-surface-raised` | Tarjetas y paneles |
| `--text-primary` | `--color-text-primary` | `#262420` | `text-text-primary` | Títulos, cuerpo y montos |
| `--text-muted` | `--color-text-muted` | `#666159` | `text-text-muted` | Etiquetas y metadatos |
| `--border-subtle` | `--color-border-subtle` | `#E2DDD3` | `border-border-subtle` | Divisores de 1px |
| `--accent-calm` | `--color-accent-calm` | `#4A5D52` | `bg-accent-calm` / `text-accent-calm` | Acción primaria y foco |
| `--status-success` | `--color-status-success` | `#3F624D` | `text-status-success` | Entradas y saldos a favor (Badge `success`) |
| `--status-warning` | `--color-status-warning` | `#8A6A2F` | `text-status-warning` | Estados intermedios o de atención (Badge `warning`) |
| `--status-error` | `--color-status-error` | `#8A4A42` | `text-status-error` | Salidas y alertas sobrias (Badge `error`) |
| `--accent-calm-hover` | `--color-accent-calm-hover` | `#3E4F45` | `bg-accent-calm-hover` | Hover de acción primaria |
| `--focus-ring` | `--color-focus-ring` | `#4A5D52` | `outline-focus-ring` | Anillo de foco visible |
| `--text-disabled` | `--color-text-disabled` | `#A8A29A` | `text-text-disabled` | Texto y controles deshabilitados |

> Variantes de `Badge`: `success` → `status-success`, `warning` → `status-warning`, `error` → `status-error` (`success` equivale al antiguo positive y `error` al antiguo negative).

> Superficies de estado: el fondo y el borde del Badge se derivan del mismo token con modificadores de opacidad (`bg-status-success/10 border border-status-success/30 text-status-success`, análogo para `warning` y `error`). No se crean tokens `-soft` adicionales.

## 4. Tipografía
- Familia: `--font-sans`: `"Inter", ui-sans-serif, system-ui, sans-serif` (Inter cargada en el cliente, con fallback de sistema).

| Token | Valor | Uso |
|---|---|---|
| `--text-xs` | `0.75rem` | Metadatos, fechas y helpers |
| `--text-sm` | `0.875rem` | Etiquetas y texto secundario |
| `--text-base` | `1rem` | Cuerpo |
| `--text-lg` | `1.125rem` | Subtítulos |
| `--text-xl` | `1.25rem` | Títulos de sección |
| `--text-2xl` | `1.5rem` | Montos destacados |

- Pesos: `--font-weight-regular: 400`, `--font-weight-medium: 500`, `--font-weight-semibold: 600`.
- Jerarquía: `h1` → `text-xl`, `h2` → `text-lg`, `h3` → `text-base`, todos con `font-semibold`; cuerpo con `text-base` + `font-regular`.
- Escala en desktop: a partir de `md` (48rem) todo sube un paso (`xs`→`sm`, `sm`→`base`, `base`→`lg`, `lg`→`xl`, `xl`→`2xl`) mediante variantes `md:` o la regla base equivalente.
- Todo monto, saldo o columna numérica debe usar `tabular-nums`.

## 5. Espaciado, layout y responsive
- Base de espaciado: `--spacing: 0.25rem` (escala de Tailwind v4).
- Contenedor de contenido: `--container-content: 48rem` (`max-w-content`) con `px-4` de padding lateral. Se centra con `mx-auto` en páginas sin sidebar; el AppShell lo alinea junto a la sidebar en desktop.
- Breakpoints: usar los valores por defecto de Tailwind v4 (`sm` 40rem, `md` 48rem, `lg` 64rem, `xl` 80rem, `2xl` 96rem) sin sobrescribirlos en esta fase.
- Regla mobile-first: los estilos base aplican a pantallas pequeñas; las variantes (`sm:`, `md:`, …) solo amplían el layout.
- No introducir medidas arbitrarias (`w-[...]`, `p-[...]`, `text-[...]`) si existe un token o utilidad equivalente.

## 6. Forma y elevación
- Radios sobrios: `--radius-control: 0.375rem` y `--radius-panel: 0.5rem`.
- Sin sombras decorativas: jerarquía resuelta con espacio en blanco y `border-subtle`.

## 7. Estados e interacción
- Hover (acción primaria): `hover:bg-accent-calm-hover`.
- Foco visible: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring` en todo elemento interactivo.
- Deshabilitado: `disabled:opacity-50 disabled:cursor-not-allowed` + `text-text-disabled`.
- Superficies de estado (Badge):
    - success: `bg-status-success/10 border border-status-success/30 text-status-success`
    - warning: `bg-status-warning/10 border border-status-warning/30 text-status-warning`
    - error: `bg-status-error/10 border border-status-error/30 text-status-error`
- El color de estado nunca es el único indicador: siempre se acompaña con texto.

## 8. Accesibilidad
- `focus-visible` obligatorio en todo control interactivo; nunca eliminar el outline sin un reemplazo visible.
- El color no es el único medio para transmitir estado: success/warning/error llevan texto.
- Área táctil mínima: 44×44 px para controles en pantallas táctiles.
- Respetar `prefers-reduced-motion` en animaciones (el Spinner puede mantenerse como indicador estático o con animación reducida).
- Contraste mínimo AA (WCAG 2.1) verificado:

| Primer plano | surface-base | surface-raised |
|---|---|---|
| `text-primary` | 14.09:1 | 14.97:1 |
| `text-muted` | 5.59:1 | 5.94:1 |
| `accent-calm` | 6.41:1 | 6.81:1 |
| `accent-calm-hover` | 7.93:1 | 8.42:1 |
| `status-success` | 6.23:1 | 6.62:1 |
| `status-warning` | 4.57:1 | 4.85:1 |
| `status-error` | 6.09:1 | 6.47:1 |
| `text-disabled` | 2.30:1 (exento) | 2.45:1 (exento) |

> `text-disabled` queda por debajo de AA a propósito; WCAG exime el contenido deshabilitado.

## 9. Base global
- `body`: `background: var(--surface-base)`, `color: var(--text-primary)`, `font-family: var(--font-sans)` y `-webkit-font-smoothing: antialiased`.
- `::selection`: fondo `--accent-calm` y texto `--surface-raised`.
- Links: `color: var(--accent-calm)` con `text-underline-offset: 2px`.
- Carga de fuente: self-host con `@fontsource/inter` (subset latin) y `font-display: swap`.

## 10. Movimiento
- Duraciones: `--duration-fast: 150ms` (hover, foco) y `--duration-base: 200ms` (transiciones de estado).
- Easing: `--ease-standard: cubic-bezier(0.2, 0, 0, 1)`.
- Regla: usar transiciones sutiles (`transition-colors`, `transition-opacity`); no animar layout ni sombras.
- `prefers-reduced-motion: reduce` desactiva transiciones y animaciones no esenciales.

## 11. Gobernanza de tokens
- Convención de nombres: `--{grupo}-{rol}-{estado}` (p. ej. `--status-success`, `--accent-calm-hover`).
- Todo token nuevo debe registrarse en este documento (valor, clase Tailwind y uso) antes de usarse.
- Los componentes no definen variables CSS locales ni valores hexadecimales; si falta un token, se propone su adición aquí.
- Renombrar o eliminar un token implica actualizar todos sus usos y este documento.

## 12. Reglas para el agente
- Usar únicamente clases derivadas de los tokens anteriores.
- No usar paletas por defecto de Tailwind (`slate`, `gray`, `zinc`, `emerald`, `red`, `amber`) ni valores hexadecimales en componentes.
- No agregar utilidades `dark:` ni tokens especulativos para pantallas aún no diseñadas.

## 13. Criterio de cierre
- [ ] `src/index.css` compila con Tailwind v4 (`pnpm -C frontend build` en verde) y contiene `@import "tailwindcss";` seguido de los tokens (`:root` con valores crudos + `@theme inline` con el mapeo `--color-*`).
- [ ] Las utilidades derivadas existen y se usan: `bg-surface-base`, `bg-surface-raised`, `text-text-primary`, `text-text-muted`, `border-border-subtle`, `bg-accent-calm`/`text-accent-calm`, `text-status-success`, `text-status-warning`, `text-status-error`.
- [ ] Sin clases de paleta por defecto (`slate`, `gray`, `zinc`, `emerald`, `red`, `amber`) ni valores hexadecimales hardcodeados en `src/components/**` y `src/pages/**` (verificable con grep).
- [ ] Sin utilidades `dark:` ni tokens fuera de los documentados en las secciones 3 a 5; sin selector de tema.
- [ ] Escala tipográfica, pesos y jerarquía aplicados; sin tamaños arbitrarios (`text-[...]`).
- [ ] Layout mobile-first con `max-w-content`, `px-4` y breakpoints por defecto sin override (`mx-auto` solo en páginas sin sidebar).
- [ ] `tabular-nums` aplicado a montos, saldos y columnas numéricas.
- [ ] Estados hover, focus-visible y disabled usan los tokens definidos; todo elemento interactivo tiene foco visible.
- [ ] `Badge` usa las superficies de estado con modificadores de opacidad (sin tokens `-soft`).
- [ ] Accesibilidad: área táctil 44×44 px, color no único indicador, `prefers-reduced-motion` respetado y contrastes de la sección 8 verificados.
- [ ] `--font-sans` carga Inter con fallback de sistema.
- [ ] Variantes del `Badge` mapeadas a `status-success` / `status-warning` / `status-error`.
- [ ] La guía de estilos provisional de `frontend-spec.md` queda marcada como reemplazada por este enabler.
- [ ] Base global aplicada en `src/index.css` (`body`, `::selection`, links) e Inter cargada con `font-display: swap`.
- [ ] Movimiento: duraciones y `--ease-standard` usados en transiciones; `prefers-reduced-motion` desactiva las no esenciales.
- [ ] Gobernanza: todo token usado está registrado en este documento; sin variables locales ni hexadecimales en componentes.
