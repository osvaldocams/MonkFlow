import "@testing-library/jest-dom/vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Spinner } from "./Spinner"

afterEach(() => {
    cleanup()
})

describe("Spinner", () => {
    it("expone un estado accesible de carga", () => {
        render(<Spinner />)

        expect(screen.getByRole("status", { name: "Cargando" })).toBeInTheDocument()
    })
})
