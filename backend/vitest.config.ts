import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        include: ["tests/**/*.test.ts"],
        env: {
            NODE_ENV: "test",
            POSTGRES_USER: "test",
            POSTGRES_PASSWORD: "test",
            POSTGRES_DB: "test",
        },
    },
});
