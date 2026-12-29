import { z } from "zod";

export const userResponseSchema = z.object({
    id: z.uuid(),
    name: z.string(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
});

export type UserResponse = z.infer<typeof userResponseSchema>;
