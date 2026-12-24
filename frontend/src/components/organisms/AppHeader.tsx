import { LogOut, Menu, Moon } from "lucide-react"
import type { Ref } from "react"
import { Link } from "react-router-dom"
import { IconButton } from "../atoms/IconButton"
import { Logo } from "../atoms/Logo"

type AppHeaderProps = {
    isMenuOpen: boolean
    onMenuClick: () => void
    menuButtonRef?: Ref<HTMLButtonElement>
}

export function AppHeader({ isMenuOpen, onMenuClick, menuButtonRef }: AppHeaderProps) {
    return (
        <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface-raised">
            <div className="flex items-center justify-between gap-4 px-4 py-2">
                <div className="flex items-center gap-2">
                    <IconButton
                        ref={menuButtonRef}
                        className="lg:hidden"
                        aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                        aria-expanded={isMenuOpen}
                        aria-controls="navigation-drawer"
                        onClick={onMenuClick}
                    >
                        <Menu aria-hidden="true" className="h-5 w-5" />
                    </IconButton>
                    <Link
                        to="/"
                        className="inline-flex min-h-11 items-center rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                    >
                        <Logo />
                    </Link>
                </div>
                <div className="flex items-center gap-1">
                    <IconButton disabled aria-label="Cambiar tema (próximamente)">
                        <Moon aria-hidden="true" className="h-5 w-5" />
                    </IconButton>
                    <IconButton disabled aria-label="Cerrar sesión (próximamente)">
                        <LogOut aria-hidden="true" className="h-5 w-5" />
                    </IconButton>
                </div>
            </div>
        </header>
    )
}
