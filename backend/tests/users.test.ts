import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";

const { limitMock } = vi.hoisted(() => ({
    limitMock: vi.fn(),
}));

vi.mock("../src/db/index.js", () => ({
    db: {
        select: vi.fn(() => ({
            from: vi.fn(() => ({
                where: vi.fn(() => ({
                    limit: limitMock,
                })),
            })),
        })),
    },
    pool: {},
}));

import server from "../src/server.js";

const DEFAULT_USER_ID = "00000000-0000-4000-8000-000000000001";
const FIXED_CREATED_AT = new Date("2026-01-01T00:00:00.000Z");
const FIXED_UPDATED_AT = new Date("2026-01-02T12:34:56.000Z");

describe("GET /api/users/me", () => {
    afterEach(() => {
        limitMock.mockReset();
        vi.restoreAllMocks();
    });

    it("responde 200 con el usuario base y fechas serializadas como ISO 8601 UTC", async () => {
        limitMock.mockResolvedValueOnce([
            {
                id: DEFAULT_USER_ID,
                name: "Usuario base",
                createdAt: FIXED_CREATED_AT,
                updatedAt: FIXED_UPDATED_AT,
            },
        ]);

        const response = await request(server).get("/api/users/me");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            id: DEFAULT_USER_ID,
            name: "Usuario base",
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-02T12:34:56.000Z",
        });
        expect(typeof response.body.createdAt).toBe("string");
        expect(typeof response.body.updatedAt).toBe("string");
        expect(response.body.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
        expect(response.body.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it("responde 404 cuando el usuario base no existe", async () => {
        limitMock.mockResolvedValueOnce([]);

        const response = await request(server).get("/api/users/me");

        expect(response.status).toBe(404);
        expect(response.body).toEqual({
            status: "error",
            message: "Usuario no encontrado",
        });
    });

    it("responde 500 genérico cuando falla la dependencia sin exponer detalles internos", async () => {
        const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
        limitMock.mockRejectedValueOnce(new Error("connection refused: password=secret"));

        const response = await request(server).get("/api/users/me");

        expect(response.status).toBe(500);
        expect(response.body).toEqual({
            status: "error",
            message: "Error interno del servidor",
        });
        expect(JSON.stringify(response.body)).not.toContain("connection refused");
        expect(JSON.stringify(response.body)).not.toContain("secret");
        expect(JSON.stringify(response.body)).not.toContain("stack");
        expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it.each([
        {
            description: "nombre vacío (min(1))",
            row: {
                id: DEFAULT_USER_ID,
                name: "",
                createdAt: FIXED_CREATED_AT,
                updatedAt: FIXED_UPDATED_AT,
            },
        },
        {
            description: "id no UUID",
            row: {
                id: "no-es-un-uuid",
                name: "Usuario base",
                createdAt: FIXED_CREATED_AT,
                updatedAt: FIXED_UPDATED_AT,
            },
        },
        {
            description: "nombre de más de 120 caracteres (max(120))",
            row: {
                id: DEFAULT_USER_ID,
                name: "a".repeat(121),
                createdAt: FIXED_CREATED_AT,
                updatedAt: FIXED_UPDATED_AT,
            },
        },
    ])(
        "responde 500 genérico (no 400) cuando la fila del usuario no cumple el contrato de respuesta: $description",
        async ({ row }) => {
            const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
            limitMock.mockResolvedValueOnce([row]);

            const response = await request(server).get("/api/users/me");

            expect(response.status).toBe(500);
            expect(response.status).not.toBe(400);
            expect(response.body).toEqual({
                status: "error",
                message: "Error interno del servidor",
            });
            expect(response.body).not.toHaveProperty("errors");
            expect(response.body).not.toHaveProperty("issues");

            const bodyText = JSON.stringify(response.body);
            expect(bodyText).not.toContain("Respuesta de usuario inválida");
            expect(bodyText).not.toContain("name");
            expect(bodyText).not.toContain("uuid");
            expect(bodyText).not.toContain("Zod");
            expect(bodyText).not.toContain("stack");
            expect(consoleErrorSpy).toHaveBeenCalled();
        },
    );
});
