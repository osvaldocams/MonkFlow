import "@testing-library/jest-dom/vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { useHealthQuery } from "../hooks/useHealthQuery"
import SystemStatusPage from "./SystemStatusPage"

vi.mock("../hooks/useHealthQuery", () => ({
    useHealthQuery: vi.fn(),
}))

afterEach(() => {
    cleanup()
})

const mockedUseHealthQuery = vi.mocked(useHealthQuery)

type MockedHealthQuery = {
    isPending: boolean
    isError: boolean
    data?: {
        status: "ok"
        database: "connected"
        timestamp: string
    }
}

function mockHealthQuery(result: MockedHealthQuery): void {
    mockedUseHealthQuery.mockReturnValue(result as unknown as ReturnType<typeof useHealthQuery>)
}

describe("SystemStatusPage", () => {
    it("muestra el indicador de carga mientras la consulta está pendiente", () => {
        mockHealthQuery({ isPending: true, isError: false })

        render(<SystemStatusPage />)

        expect(screen.getByRole("status", { name: "Cargando" })).toBeInTheDocument()
    })

    it("muestra el estado conectado de API y base de datos cuando la consulta tiene éxito", () => {
        mockHealthQuery({
            isPending: false,
            isError: false,
            data: {
                status: "ok",
                database: "connected",
                timestamp: "2026-12-22T12:00:00.000Z",
            },
        })

        render(<SystemStatusPage />)

        expect(screen.getByRole("heading", { name: "Estado del sistema" })).toBeInTheDocument()
        expect(screen.getByText("API")).toBeInTheDocument()
        expect(screen.getByText("Base de datos")).toBeInTheDocument()
        expect(screen.getAllByText("Conectado")).toHaveLength(2)
        expect(screen.getByText(/Última comprobación/)).toBeInTheDocument()
    })

    it("muestra un mensaje de error controlado cuando la consulta falla", () => {
        mockHealthQuery({ isPending: false, isError: true })

        render(<SystemStatusPage />)

        expect(screen.getByText("Sin conexión con el servidor")).toBeInTheDocument()
    })
})
