import "dotenv/config";
import { z } from "zod";

const envSchema = z
    .object({
        NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
        PORT: z.coerce.number().int().positive().default(3000),
        CORS_ORIGIN: z.string().url().default("http://localhost:5173"),
        DATABASE_URL: z.string().url().optional(),
        POSTGRES_USER: z.string().min(1).optional(),
        POSTGRES_PASSWORD: z.string().min(1).optional(),
        POSTGRES_HOST: z.string().min(1).default("localhost"),
        POSTGRES_PORT: z.coerce.number().int().positive().default(5432),
        POSTGRES_DB: z.string().min(1).optional(),
    })
    .superRefine((value, ctx) => {
        if (value.DATABASE_URL) {
            return;
        }

        const requiredFields = ["POSTGRES_USER", "POSTGRES_PASSWORD", "POSTGRES_DB"] as const;

        for (const field of requiredFields) {
            if (!value[field]) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: [field],
                    message: `Requerido cuando DATABASE_URL no está definido`,
                });
            }
        }
    });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error(
        "Configuración de entorno inválida:",
        parsed.error.flatten().fieldErrors,
    );
    process.exit(1);
}

const data = parsed.data;

const databaseUrl =
    data.DATABASE_URL ??
    `postgresql://${encodeURIComponent(data.POSTGRES_USER ?? "")}:${encodeURIComponent(data.POSTGRES_PASSWORD ?? "")}@${data.POSTGRES_HOST}:${data.POSTGRES_PORT}/${data.POSTGRES_DB ?? ""}`;

export const env = {
    ...data,
    databaseUrl,
} as const;

export type Env = typeof env;
