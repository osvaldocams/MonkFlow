import { NavLink } from "react-router-dom"

type NavItemProps = {
    to: string
    label: string
    end?: boolean
    onNavigate?: () => void
}

export function NavItem({ to, label, end = false, onNavigate }: NavItemProps) {
    return (
        <NavLink
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
                `flex min-h-11 items-center rounded-control px-3 text-sm font-medium transition-colors duration-[var(--duration-fast)] ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:text-base ${
                    isActive
                        ? "bg-accent-calm/10 text-accent-calm"
                        : "text-text-muted hover:bg-accent-calm/5 hover:text-text-primary"
                }`
            }
        >
            {label}
        </NavLink>
    )
}
