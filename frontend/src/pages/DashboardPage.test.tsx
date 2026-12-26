import "@testing-library/jest-dom/vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import DashboardPage from "./DashboardPage"

afterEach(() => {
    cleanup()
})

describe("DashboardPage", () => {
    it("muestra el título y el aviso de sección en construcción", () => {
        render(<DashboardPage />)

        expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument()
        expect(screen.getByText("En construcción")).toBeInTheDocument()
    })
})
