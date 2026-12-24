import { NavItem } from "../molecules/NavItem"

type AppNavigationProps = {
    onNavigate?: () => void
}

const NAV_ITEMS = [
    { to: "/dashboard", label: "Dashboard", end: true },
    { to: "/movimientos", label: "Movimientos" },
    { to: "/configuracion", label: "Configuración" },
] as const

export function AppNavigation({ onNavigate }: AppNavigationProps) {
    return (
        <nav aria-label="Navegación principal">
            <ul className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                    <li key={item.to}>
                        <NavItem
                            to={item.to}
                            label={item.label}
                            end={"end" in item ? item.end : undefined}
                            onNavigate={onNavigate}
                        />
                    </li>
                ))}
            </ul>
        </nav>
    )
}
