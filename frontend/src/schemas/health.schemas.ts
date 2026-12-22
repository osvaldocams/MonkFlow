import { z } from "zod"

export const healthResponseSchema = z.object({
    status: z.literal("ok"),
    database: z.literal("connected"),
    timestamp: z.string(),
})

export type HealthResponse = z.infer<typeof healthResponseSchema>
