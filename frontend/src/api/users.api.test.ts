import { AxiosHeaders, type AxiosResponse } from "axios"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ZodError } from "zod"
import apiClient, { ApiError } from "../lib/axios"
import type { UserResponse } from "../schemas/user.schemas"
import { fetchCurrentUser } from "./users.api"

vi.mock("../lib/axios", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../lib/axios")>()
    return {
        ...actual,
        default: {
            get: vi.fn(),
        },
    }
})

const mockedGet = vi.mocked(apiClient.get)

const VALID_USER: UserResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Usuario base",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
}

function createAxiosResponse(data: unknown): AxiosResponse<unknown> {
    return {
        data,
        status: 200,
        statusText: "OK",
        headers: {},
        config: { headers: new AxiosHeaders() },
    }
}

afterEach(() => {
    mockedGet.mockReset()
})

describe("fetchCurrentUser", () => {
    it("llama a apiClient.get('/users/me') y devuelve el usuario parseado según el contrato", async () => {
        mockedGet.mockResolvedValue(createAxiosResponse(VALID_USER))

        const result = await fetchCurrentUser()

        expect(mockedGet).toHaveBeenCalledTimes(1)
        expect(mockedGet).toHaveBeenCalledWith("/users/me")
        expect(result).toEqual(VALID_USER)
    })

    it("acepta un nombre en el límite máximo de 120 caracteres", async () => {
        const boundaryUser = { ...VALID_USER, name: "a".repeat(120) }
        mockedGet.mockResolvedValue(createAxiosResponse(boundaryUser))

        await expect(fetchCurrentUser()).resolves.toEqual(boundaryUser)
    })

    it("rechaza la respuesta cuando falta name", async () => {
        const withoutName: Record<string, unknown> = { ...VALID_USER }
        delete withoutName.name
        mockedGet.mockResolvedValue(createAxiosResponse(withoutName))

        await expect(fetchCurrentUser()).rejects.toBeInstanceOf(ZodError)
    })

    it.each([
        { case: "vacío", name: "" },
        { case: "mayor de 120 caracteres", name: "a".repeat(121) },
        { case: "no string", name: 42 },
    ])("rechaza la respuesta cuando name es $case", async ({ name }) => {
        mockedGet.mockResolvedValue(createAxiosResponse({ ...VALID_USER, name }))

        await expect(fetchCurrentUser()).rejects.toBeInstanceOf(ZodError)
    })

    it.each([
        { field: "createdAt", value: "2026-01-01" },
        { field: "createdAt", value: "no-es-una-fecha" },
        { field: "updatedAt", value: "2026/01/01 00:00:00" },
        { field: "updatedAt", value: "" },
    ])("rechaza la respuesta cuando $field no es una fecha ISO 8601 ($value)", async ({ field, value }) => {
        mockedGet.mockResolvedValue(createAxiosResponse({ ...VALID_USER, [field]: value }))

        await expect(fetchCurrentUser()).rejects.toBeInstanceOf(ZodError)
    })

    it("rechaza la respuesta cuando id no es un UUID válido", async () => {
        mockedGet.mockResolvedValue(createAxiosResponse({ ...VALID_USER, id: "12345" }))

        await expect(fetchCurrentUser()).rejects.toBeInstanceOf(ZodError)
    })

    it("propaga sin alterar los errores de la petición HTTP", async () => {
        const apiError = new ApiError("Usuario no encontrado", { status: 404 })
        mockedGet.mockRejectedValue(apiError)

        await expect(fetchCurrentUser()).rejects.toBe(apiError)
        expect(mockedGet).toHaveBeenCalledTimes(1)
        expect(mockedGet).toHaveBeenCalledWith("/users/me")
    })
})
