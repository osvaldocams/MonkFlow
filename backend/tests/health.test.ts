import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";

const { executeMock } = vi.hoisted(() => ({
    executeMock: vi.fn(),
}));

vi.mock("../src/db/index.js", () => ({
    db: { execute: executeMock },
    pool: {},
}));

import server from "../src/server.js";

describe("GET /api/health", () => {
    afterEach(() => {
        executeMock.mockReset();
    });

    it("responde 200 OK cuando la base de datos está disponible", async () => {
        executeMock.mockResolvedValueOnce({ rows: [{ "?column?": 1 }] });

        const response = await request(server).get("/api/health");

        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            status: "ok",
            database: "connected",
        });
        expect(typeof response.body.timestamp).toBe("string");
    });

    it("responde 503 Service Unavailable cuando la base de datos falla", async () => {
        executeMock.mockRejectedValueOnce(new Error("connection refused"));

        const response = await request(server).get("/api/health");

        expect(response.status).toBe(503);
        expect(response.body).toMatchObject({
            status: "error",
            database: "disconnected",
        });
        expect(typeof response.body.timestamp).toBe("string");
    });
});
