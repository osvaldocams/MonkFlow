import { Copyright } from "lucide-react"
import { useCallback, useRef, useState } from "react"
import { Outlet } from "react-router-dom"
import { useCurrentUserQuery } from "../../hooks/useCurrentUserQuery"
import { UserFooter } from "../molecules/UserFooter"
import { AppHeader } from "../organisms/AppHeader"
import { AppNavigation } from "../organisms/AppNavigation"
import { NavigationDrawer } from "../organisms/NavigationDrawer"

export function AppShell() {
    const { data, isError, isPending } = useCurrentUserQuery()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const menuButtonRef = useRef<HTMLButtonElement>(null)

    const closeMenu = useCallback(() => {
        setIsMenuOpen(false)
        menuButtonRef.current?.focus()
    }, [])

    const toggleMenu = useCallback(() => {
        setIsMenuOpen((previous) => !previous)
    }, [])

    const year = new Date().getFullYear()
    const userName = isPending
        ? "Cargando usuario…"
        : isError || !data
          ? "Usuario no disponible"
          : data.name

    return (
        <div className="flex min-h-screen flex-col bg-surface-base text-text-primary">
            <a
                href="#contenido"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface-raised focus:px-4 focus:py-2 focus:focus-visible:outline-2 focus:focus-visible:outline-offset-2 focus:focus-visible:outline-focus-ring"
            >
                Saltar al contenido
            </a>
            <AppHeader
                isMenuOpen={isMenuOpen}
                onMenuClick={toggleMenu}
                menuButtonRef={menuButtonRef}
            />
            <div className="flex flex-1">
                <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border-subtle bg-surface-raised p-4 lg:flex">
                    <AppNavigation />
                    <UserFooter userName={userName} />
                </aside>
                <main id="contenido" className="w-full max-w-content flex-1 px-4 py-8">
                    <Outlet />
                </main>
            </div>
            <footer className="px-4 pb-6 pt-2 text-center text-xs text-text-muted md:text-sm">
                <p className="flex items-center justify-center gap-1.5">
                    <Copyright aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{`${year} MonkFlow. Todos los derechos reservados.`}</span>
                </p>
            </footer>
            <NavigationDrawer
                isOpen={isMenuOpen}
                onClose={closeMenu}
                userName={userName}
            />
        </div>
    )
}
