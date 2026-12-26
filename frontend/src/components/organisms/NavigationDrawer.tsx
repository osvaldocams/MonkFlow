import { X } from "lucide-react"
import { useEffect, useRef } from "react"
import { IconButton } from "../atoms/IconButton"
import { UserFooter } from "../molecules/UserFooter"
import { AppNavigation } from "./AppNavigation"

type NavigationDrawerProps = {
    isOpen: boolean
    onClose: () => void
    userName: string
}

export function NavigationDrawer({ isOpen, onClose, userName }: NavigationDrawerProps) {
    const panelRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!isOpen) {
            return
        }
        panelRef.current?.focus()

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose()
            }
        }
        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [isOpen, onClose])

    useEffect(() => {
        if (!isOpen) {
            return
        }
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
        return () => {
            document.body.style.overflow = previousOverflow
        }
    }, [isOpen])

    return (
        <div className="lg:hidden" aria-hidden={!isOpen} inert={!isOpen}>
            <button
                type="button"
                aria-label="Cerrar navegación"
                tabIndex={-1}
                onClick={onClose}
                className={`fixed inset-0 z-40 bg-text-primary/40 transition-opacity duration-[var(--duration-base)] ease-standard ${
                    isOpen ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
            />
            <div
                id="navigation-drawer"
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Navegación"
                tabIndex={-1}
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border-subtle bg-surface-raised p-4 transition-transform duration-[var(--duration-base)] ease-standard ${
                    isOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-text-primary md:text-base">Menú</span>
                    <IconButton aria-label="Cerrar panel de navegación" onClick={onClose}>
                        <X aria-hidden="true" className="h-5 w-5" />
                    </IconButton>
                </div>
                <div className="flex flex-1 flex-col justify-between">
                    <AppNavigation onNavigate={onClose} />
                    <UserFooter userName={userName} />
                </div>
            </div>
        </div>
    )
}
