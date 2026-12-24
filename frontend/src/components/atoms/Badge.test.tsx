import "@testing-library/jest-dom/vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Badge } from "./Badge"

afterEach(() => {
    cleanup()
})

describe("Badge", () => {
    it.each(["success", "warning", "error"] as const)(
        "muestra el texto en la variante %s",
        (variant) => {
            render(<Badge variant={variant}>En construcción</Badge>)

            expect(screen.getByText("En construcción")).toBeInTheDocument()
        }
    )
})
