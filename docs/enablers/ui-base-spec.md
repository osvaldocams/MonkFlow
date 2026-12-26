# Enabler: `ui-base-spec` — App Shell y UI Kit Transversal

## 1. Objetivo
Establecer la base de UI transversal de **MonkFlow** sobre los design tokens: el app shell (header, navegación lateral/drawer y footers) donde se montarán todas las pages, y los primeros componentes reutilizables del UI kit (`Badge`, `Spinner`, `IconButton`, `Logo`). Evita que cada feature redefina layout o componentes y asegura que la identidad visual se aplique desde un único lugar.

## 2. Alcance

**Incluye:**
- App Shell responsive: header full-width, sidebar fijo en desktop, drawer en mobile, footer de usuario y copyright.
- Navegación base con tres rutas: `/` (Dashboard), `/movimientos` y `/configuracion`, con estado activo accesible.
- Páginas placeholder para Movimientos y Configuración; el Dashboard conserva el Health card del walking skeleton.
- UI kit mínimo: `Badge`, `Spinner`, `IconButton` y `Logo`.
- Tests del shell y de los atoms con Vitest + React Testing Library.

**Excluye:**
- Dark mode funcional: el botón existe como utilidad futura deshabilitada; los tokens de dark mode llegarán en otro enabler.
- Autenticación y cierre de sesión real: la feature futura `userSeed` (scaffold, sin auth) proveerá el usuario; aquí `userName` es un prop dummy.
- Toasts (decisión diferida, ver §7.5).
- Componentes de negocio (formularios, tablas, gráficos) y datos remotos en el shell.

## 3. Pre-requisitos
- `design-tokens-spec` implementado: `src/index.css` con los tokens en `:root` y el mapeo en `@theme inline`. Sin este enabler no existen las clases ni colores válidos.
- `frontend-spec` operativo (walking skeleton en verde y `/api/health` consumido desde el Dashboard).
- `lucide-react` instalado como dependencia de producción y documentado en `docs/stack.md`.

## 4. Estructura de Archivos en `frontend/src/`

```text
frontend/src/
├── components/
│   ├── atoms/
│   │   ├── Badge.tsx
│   │   ├── IconButton.tsx
│   │   ├── Logo.tsx
│   │   └── Spinner.tsx
│   ├── molecules/
│   │   ├── NavItem.tsx
│   │   └── UserFooter.tsx
│   ├── organisms/
│   │   ├── AppHeader.tsx
│   │   ├── AppNavigation.tsx
│   │   └── NavigationDrawer.tsx
│   └── templates/
│       └── AppShell.tsx
├── pages/
│   ├── SystemStatusPage.tsx
│   ├── SystemStatusPage.test.tsx
│   ├── DashboardPage.tsx
│   ├── DashboardPage.test.tsx
│   ├── MovementsPage.tsx
│   └── SettingsPage.tsx
└── App.tsx                      (modificado: layout route con AppShell)
```

Se eliminan `components/organisms/Header.tsx` y `components/templates/MainLayout.tsx` del walking skeleton: `AppHeader` y `AppShell` los sustituyen.

## 5. App Shell

### 5.1 Layout y responsive
Template `AppShell` como layout route con `<Outlet />`:

```text
Desktop (≥ lg)
+-------------------------------------------------------------------+
| [Logo MonkFlow]                                   [tema] [salir]  |  header
+----------------+--------------------------------------------------+
| Dashboard      |                                                  |
| Movimientos    |              <Outlet /> (page)                    |
| Configuración  |                                                  |
|                |                                                  |
| [Usuario demo] |  (c) MonkFlow. Todos los derechos reservados.    |
+----------------+--------------------------------------------------+

Mobile (< lg)
+---------------------------------------+
| [≡] [Logo]                 [tema] [salir] |  header
+---------------------------------------+
|                                       |
|           <Outlet /> (page)            |
|                                       |
| (c) MonkFlow. Todos los derechos...    |
+---------------------------------------+

Drawer mobile (al pulsar ≡)
+----------------+
| Dashboard      |
| Movimientos    |
| Configuración  |
|                |
| [Usuario demo] |
+----------------+
```

- Mobile-first: los estilos base son mobile; `lg:` habilita la sidebar fija.
- Contenido: `max-w-content px-4` sobre `bg-surface-base`, alineado junto a la sidebar en desktop (sin `mx-auto`, para evitar un hueco excesivo entre la nav y el main).
- La sidebar desktop (`<aside>`) tiene `border-r border-border-subtle` y ancho fijo (`w-64`), con la nav arriba y el usuario abajo (`flex-col justify-between`).
- El copyright vive fuera de la columna de contenido, como pie full-width centrado bajo sidebar y main.

### 5.2 Header (`AppHeader`)
- `sticky top-0` con `bg-surface-raised` y `border-b border-border-subtle`.
- Izquierda: botón hamburguesa (solo mobile, `lg:hidden`) y `Logo` enlazado a `/`.
- Derecha: dos `IconButton` dummy, ambos `disabled` con `aria-label` explícito:
    - Tema: icono `Moon`, `aria-label="Cambiar tema (próximamente)"`.
    - Sesión: icono `LogOut`, `aria-label="Cerrar sesión (próximamente)"`.
- Son utilidades futuras contempladas para el primer deploy: el botón permanece visible durante el desarrollo, deshabilitado y sin efectos.
- Props: `isMenuOpen: boolean`, `onMenuClick: () => void` (para `aria-expanded` y `aria-controls`).

### 5.3 Navegación
- `AppNavigation` (organism compartido por sidebar y drawer): `<nav aria-label="Navegación principal">` con tres `NavItem`:
    - `Dashboard` → `/dashboard`
    - `Movimientos` → `/movimientos`
    - `Configuración` → `/configuracion`
    - `/` (raíz, accesible desde el logo) queda fuera de la nav y muestra solo el estado del sistema.
- `NavItem` (molecule) usa `NavLink` de React Router; el estado activo se pinta con `bg-accent-calm/10 text-accent-calm` y `NavLink` aporta `aria-current="page"`.
- Añadir nuevas entradas al menú debe ser añadir un `NavItem` a una lista de configuración; la nav se actualizará con cada feature.
- `UserFooter` (molecule): avatar con la inicial del usuario y el nombre. `userName` es un prop con dummy `"Usuario demo"`. El shell no gestiona sesión ni estado global: la futura feature `userSeed` inyectará el usuario real.
- `NavigationDrawer` (organism): overlay + panel lateral visible solo bajo `lg`.
    - `role="dialog"`, `aria-modal="true"`, `aria-label="Navegación"`.
    - Abre desde la hamburguesa (`aria-expanded="true"`, `aria-controls` apuntando al panel).
    - Se cierra con `Escape`, clic en el overlay, botón X dentro del panel y al navegar a otra ruta.
    - Al abrir, el foco pasa al panel; al cerrar, vuelve al botón hamburguesa. Scroll del body bloqueado mientras está abierto.
    - Transición suave de apertura/cierre (`duration-base` + `ease-standard`) en fondo y panel; cuando está cerrado permanece en el DOM con `aria-hidden` e `inert` para quedar fuera del árbol de accesibilidad y del foco.

### 5.4 Footer de copyright
- Al pie del contenido: icono `Copyright` de lucide (14 px) + `MonkFlow. Todos los derechos reservados.`
- Año dinámico: `© {new Date().getFullYear()}`.
- Estilo: `text-xs text-text-muted`.

### 5.5 Rutas (`App.tsx`)
```tsx
<Routes>
    <Route element={<AppShell />}>
        <Route path="/" element={<SystemStatusPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/movimientos" element={<MovementsPage />} />
        <Route path="/configuracion" element={<SettingsPage />} />
    </Route>
</Routes>
```
- `SystemStatusPage` (ruta `/`) conserva `SystemStatusCard` + `useHealthQuery` del walking skeleton y es lo único visible en la raíz de momento.
- `DashboardPage` tiene ruta propia (`/dashboard`) y es placeholder, igual que `MovementsPage` y `SettingsPage`: `h1` con el nombre de la sección y un `Badge` variant `warning` con `En construcción`.

## 6. UI Kit

### 6.1 `Badge`
- Props: `variant: "success" | "warning" | "error"` y `children`.
- Superficies derivadas de tokens con opacidad (design-tokens §7): `bg-status-<v>/10 border border-status-<v>/30 text-status-<v>`.
- Sin variantes fuera de los tokens existentes; si se necesita una nueva, se propone antes en `design-tokens-spec.md`.

### 6.2 `Spinner`
- `role="status"` y `aria-label="Cargando"`; tamaño compacto y color `accent-calm`.
- Animación de giro respetando `prefers-reduced-motion` (indicador estático o reducido).

### 6.3 `IconButton`
- `button` con un icono de `lucide-react` como `children`, `aria-label` obligatorio, tamaño táctil mínimo 44×44 px.
- Usa los estados de interacción de los tokens (hover, `focus-visible` con `outline-focus-ring`, `disabled:opacity-50 disabled:cursor-not-allowed`).

### 6.4 `Logo`
- SVG propio de MonkFlow (sin hex: `currentColor`), `aria-label="MonkFlow"`, altura fija y `text-text-primary`.

### 6.5 Toast (diferido)
No se implementa en este enabler. Cuando una feature necesite notificaciones efímeras se evaluará primero una biblioteca externa (`sonner` como candidata) frente a implementarlo a mano; la decisión se documentará antes de añadir la dependencia.

## 7. Restricciones y Reglas de Implementación
- Solo design tokens de `design-tokens-spec.md`: prohibidos hexadecimales, paletas por defecto de Tailwind o medidas arbitrarias (`w-[...]`, `text-[...]`).
- Todo texto visible de la UI en español; nombres de archivo y componentes en inglés (coherente con el repo).
- Componentes presentacionales (Atomic Design): el único estado local permitido es el del drawer; sin estado global ni fetching en el shell (el health queda en el Dashboard).
- Iconos únicamente de `lucide-react`; el logo es SVG propio.
- Indentación de 4 espacios, TypeScript estricto, cero `any`.
- No añadir dependencias adicionales a `lucide-react`.

## 8. Tests (Vitest + RTL, por rol y texto accesible)
1. `AppShell`: renderiza los landmarks (`header`, `nav` con 3 enlaces, `main`, footer) y el nombre de usuario.
2. Estado activo: el enlace de la ruta actual tiene `aria-current="page"`.
3. Drawer: la hamburguesa expone `aria-expanded="false"` → abre (`true`) → cierra con `Escape`, con clic en el overlay y al navegar; el foco vuelve a la hamburguesa.
4. Botones dummy: son accesibles por su `aria-label` y están `disabled`.
5. Copyright visible con el año actual.
6. `Badge`: cada variante muestra su texto; `Spinner`: expone `role="status"` con nombre accesible.

## 9. Criterios de Aceptación (Definition of Done)
- [ ] `pnpm -C frontend build` compila sin errores de TypeScript ni de Vite.
- [ ] `pnpm -C frontend test` en verde.
- [ ] En `http://localhost:5173` se ve el shell completo (header, nav, usuario y copyright) y las 3 rutas navegan sin recargar.
- [ ] `aria-current="page"` en el enlace activo.
- [ ] Drawer mobile operativo (hamburguesa, `Escape`, overlay y navegación) con foco gestionado.
- [ ] Botones de tema y sesión visibles, deshabilitados y con `aria-label` descriptivo.
- [ ] `Badge` y `Spinner` usan únicamente tokens y son accesibles.
- [ ] Sin hexadecimales ni paletas por defecto en `components/**` y `pages/**` (verificable con grep).
- [ ] `lucide-react` documentado en `docs/stack.md`.
- [ ] `MainLayout` y `Header` del skeleton eliminados; `HomePage` renombrada a `DashboardPage`.

## 10. Accesibilidad y Auditoría de Seguridad
- [ ] Landmarks semánticos (`header`, `nav`, `main`, `footer`) y skip link `Saltar al contenido` hacia el `main`.
- [ ] Foco visible en todo control interactivo (`outline-focus-ring`); nunca se elimina el outline.
- [ ] Área táctil mínima 44×44 px en botones y enlaces de la nav.
- [ ] A03 (XSS): `userName` y el resto de textos se renderizan como texto de React; sin `dangerouslySetInnerHTML`.
- [ ] A02: sin secretos ni datos sensibles; los botones dummy no disparan llamadas ni efectos.
- [ ] A04: el drawer no captura datos; bloquea scroll y gestiona foco mientras está abierto.
