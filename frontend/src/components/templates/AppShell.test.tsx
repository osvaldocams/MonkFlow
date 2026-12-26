import "@testing-library/jest-dom/vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { afterEach, describe, expect, it } from "vitest"
import { AppShell } from "./AppShell"

afterEach(() => {
    cleanup()
    document.body.style.overflow = ""
})

function renderShell(initialPath = "/") {
    return render(
        <MemoryRouter initialEntries={[initialPath]}>
            <Routes>
                <Route element={<AppShell />}>
                    <Route path="/" element={<div>Contenido estado</div>} />
                    <Route path="/dashboard" element={<div>Contenido dashboard</div>} />
                    <Route path="/movimientos" element={<div>Contenido movimientos</div>} />
                    <Route path="/configuracion" element={<div>Contenido configuración</div>} />
                </Route>
            </Routes>
        </MemoryRouter>
    )
}

describe("AppShell", () => {
    it("renderiza los landmarks, la navegación con tres enlaces y el nombre de usuario", () => {
        renderShell()

        expect(screen.getByRole("banner")).toBeInTheDocument()
        expect(screen.getByRole("main")).toBeInTheDocument()
        expect(screen.getByRole("contentinfo")).toBeInTheDocument()

        const nav = screen.getByRole("navigation", { name: "Navegación principal" })
        expect(within(nav).getByRole("link", { name: "Dashboard" })).toHaveAttribute(
            "href",
            "/dashboard"
        )
        expect(within(nav).getByRole("link", { name: "Movimientos" })).toBeInTheDocument()
        expect(within(nav).getByRole("link", { name: "Configuración" })).toBeInTheDocument()

        expect(within(screen.getByRole("complementary")).getByText("Usuario demo")).toBeInTheDocument()
    })

    it("marca el enlace de la ruta actual con aria-current", () => {
        renderShell("/movimientos")

        expect(screen.getByRole("link", { name: "Movimientos" })).toHaveAttribute(
            "aria-current",
            "page"
        )
        expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current")
    })

    it("abre y cierra el drawer con la hamburguesa, gestiona el foco y bloquea el scroll", () => {
        renderShell()

        const menuButton = screen.getByRole("button", { name: "Abrir menú" })
        expect(menuButton).toHaveAttribute("aria-expanded", "false")
        expect(screen.queryByRole("dialog", { name: "Navegación" })).not.toBeInTheDocument()

        fireEvent.click(menuButton)

        const dialog = screen.getByRole("dialog", { name: "Navegación" })
        expect(menuButton).toHaveAttribute("aria-expanded", "true")
        expect(dialog).toHaveFocus()
        expect(document.body.style.overflow).toBe("hidden")

        fireEvent.keyDown(document, { key: "Escape" })

        expect(screen.queryByRole("dialog", { name: "Navegación" })).not.toBeInTheDocument()
        expect(menuButton).toHaveFocus()
        expect(menuButton).toHaveAttribute("aria-expanded", "false")
        expect(document.body.style.overflow).toBe("")
    })

    it("cierra el drawer con clic en el overlay", () => {
        renderShell()

        fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }))
        expect(screen.getByRole("dialog", { name: "Navegación" })).toBeInTheDocument()

        fireEvent.click(screen.getByRole("button", { name: "Cerrar navegación" }))

        expect(screen.queryByRole("dialog", { name: "Navegación" })).not.toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveFocus()
    })

    it("cierra el drawer con el botón X del panel", () => {
        renderShell()

        fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }))
        const dialog = screen.getByRole("dialog", { name: "Navegación" })
        fireEvent.click(within(dialog).getByRole("button", { name: "Cerrar panel de navegación" }))

        expect(screen.queryByRole("dialog", { name: "Navegación" })).not.toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveFocus()
    })

    it("cierra el drawer al navegar a otra ruta", () => {
        renderShell()

        fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }))
        const dialog = screen.getByRole("dialog", { name: "Navegación" })
        fireEvent.click(within(dialog).getByRole("link", { name: "Movimientos" }))

        expect(screen.getByText("Contenido movimientos")).toBeInTheDocument()
        expect(screen.queryByRole("dialog", { name: "Navegación" })).not.toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveFocus()
    })

    it("muestra los botones dummy deshabilitados y accesibles por su aria-label", () => {
        renderShell()

        expect(screen.getByRole("button", { name: "Cambiar tema (próximamente)" })).toBeDisabled()
        expect(screen.getByRole("button", { name: "Cerrar sesión (próximamente)" })).toBeDisabled()
    })

    it("muestra el copyright con el año actual", () => {
        renderShell()

        const year = new Date().getFullYear()
        expect(screen.getByText(new RegExp(`${year} MonkFlow\\. Todos los derechos reservados\\.`))).toBeInTheDocument()
    })
})
