import { eq } from "drizzle-orm";
import { DEFAULT_USER_ID } from "../db/default-user.js";
import { db } from "../db/index.js";
import { users, type User } from "../db/schema.js";

export async function getCurrentUser(): Promise<User | null> {
    const rows = await db
        .select()
        .from(users)
        .where(eq(users.id, DEFAULT_USER_ID))
        .limit(1);

    return rows[0] ?? null;
}
