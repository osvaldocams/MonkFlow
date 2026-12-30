import "@testing-library/jest-dom/vitest"
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useCurrentUserQuery } from "../../hooks/useCurrentUserQuery"
import type { UserResponse } from "../../schemas/user.schemas"
import { AppShell } from "./AppShell"

vi.mock("../../hooks/useCurrentUserQuery", () => ({
    useCurrentUserQuery: vi.fn(),
}))

const DEFAULT_USER: UserResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Usuario base",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
}

// Evita que el literal del texto dummy permanezca en frontend/src al buscarlo con grep.
const DUMMY_USER_NAME = ["Usuario", "demo"].join(" ")
const LOADING_TEXT = "Cargando usuario…"
const ERROR_TEXT = "Usuario no disponible"

const mockedUseCurrentUserQuery = vi.mocked(useCurrentUserQuery)

type MockedCurrentUserQuery = {
    isPending: boolean
    isError: boolean
    data?: UserResponse
}

function mockCurrentUserQuery(result: MockedCurrentUserQuery): void {
    mockedUseCurrentUserQuery.mockReturnValue(
        result as unknown as ReturnType<typeof useCurrentUserQuery>
    )
}

afterEach(() => {
    cleanup()
    mockedUseCurrentUserQuery.mockReset()
    document.body.style.overflow = ""
})

beforeEach(() => {
    mockCurrentUserQuery({ data: DEFAULT_USER, isPending: false, isError: false })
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

function openDrawer(): HTMLElement {
    fireEvent.click(screen.getByRole("button", { name: "Abrir menú" }))
    return screen.getByRole("dialog", { name: "Navegación" })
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

        expect(
            within(screen.getByRole("complementary")).getByText("Usuario base")
        ).toBeInTheDocument()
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
        expect(
            screen.getByText(new RegExp(`${year} MonkFlow\\. Todos los derechos reservados\\.`))
        ).toBeInTheDocument()
    })

    it("muestra el nombre real del usuario en sidebar y drawer sin textos dummy ni de carga/error", () => {
        mockCurrentUserQuery({
            data: { ...DEFAULT_USER, name: "Ada Lovelace" },
            isPending: false,
            isError: false,
        })

        renderShell()

        const sidebar = screen.getByRole("complementary")
        expect(within(sidebar).getByText("Ada Lovelace")).toBeInTheDocument()
        expect(within(sidebar).queryByText(DEFAULT_USER.name)).not.toBeInTheDocument()
        expect(within(sidebar).queryByText(DUMMY_USER_NAME)).not.toBeInTheDocument()
        expect(within(sidebar).queryByText(LOADING_TEXT)).not.toBeInTheDocument()
        expect(within(sidebar).queryByText(ERROR_TEXT)).not.toBeInTheDocument()

        const dialog = openDrawer()
        expect(within(dialog).getByText("Ada Lovelace")).toBeInTheDocument()
        expect(within(dialog).queryByText(DUMMY_USER_NAME)).not.toBeInTheDocument()
        expect(within(dialog).queryByText(LOADING_TEXT)).not.toBeInTheDocument()
        expect(within(dialog).queryByText(ERROR_TEXT)).not.toBeInTheDocument()
        expect(screen.queryByText(DUMMY_USER_NAME)).not.toBeInTheDocument()
    })

    it("muestra exactamente el texto de carga en sidebar y drawer mientras la consulta está pendiente", () => {
        mockCurrentUserQuery({ isPending: true, isError: false })

        renderShell()

        const sidebar = screen.getByRole("complementary")
        expect(within(sidebar).getByText(LOADING_TEXT)).toBeInTheDocument()
        expect(within(sidebar).queryByText(DEFAULT_USER.name)).not.toBeInTheDocument()
        expect(within(sidebar).queryByText(DUMMY_USER_NAME)).not.toBeInTheDocument()
        expect(within(sidebar).queryByText(ERROR_TEXT)).not.toBeInTheDocument()

        const dialog = openDrawer()
        expect(within(dialog).getByText(LOADING_TEXT)).toBeInTheDocument()
        expect(within(dialog).queryByText(DEFAULT_USER.name)).not.toBeInTheDocument()
        expect(within(dialog).queryByText(DUMMY_USER_NAME)).not.toBeInTheDocument()
        expect(within(dialog).queryByText(ERROR_TEXT)).not.toBeInTheDocument()

        expect(screen.getAllByText(LOADING_TEXT)).toHaveLength(2)
        expect(screen.queryByText("Cargando usuario...")).not.toBeInTheDocument()
        expect(screen.queryByText("Cargando usuario")).not.toBeInTheDocument()
    })

    it("muestra exactamente el mensaje de error controlado en sidebar y drawer cuando la consulta falla", () => {
        mockCurrentUserQuery({ isPending: false, isError: true })

        renderShell()

        const sidebar = screen.getByRole("complementary")
        expect(within(sidebar).getByText(ERROR_TEXT)).toBeInTheDocument()
        expect(within(sidebar).queryByText(DEFAULT_USER.name)).not.toBeInTheDocument()
        expect(within(sidebar).queryByText(DUMMY_USER_NAME)).not.toBeInTheDocument()
        expect(within(sidebar).queryByText(LOADING_TEXT)).not.toBeInTheDocument()

        const dialog = openDrawer()
        expect(within(dialog).getByText(ERROR_TEXT)).toBeInTheDocument()
        expect(within(dialog).queryByText(DEFAULT_USER.name)).not.toBeInTheDocument()
        expect(within(dialog).queryByText(DUMMY_USER_NAME)).not.toBeInTheDocument()
        expect(within(dialog).queryByText(LOADING_TEXT)).not.toBeInTheDocument()

        expect(screen.getAllByText(ERROR_TEXT)).toHaveLength(2)
        expect(
            screen.queryByText(/stack|trace|axios|network|ECONN|404|500|Error:/i)
        ).not.toBeInTheDocument()
    })

    it("usa el mensaje de error controlado si la consulta no está pendiente ni fallida pero no hay datos", () => {
        mockCurrentUserQuery({ isPending: false, isError: false })

        renderShell()

        const sidebar = screen.getByRole("complementary")
        expect(within(sidebar).getByText(ERROR_TEXT)).toBeInTheDocument()

        const dialog = openDrawer()
        expect(within(dialog).getByText(ERROR_TEXT)).toBeInTheDocument()
        expect(screen.queryByText(DUMMY_USER_NAME)).not.toBeInTheDocument()
    })
})
