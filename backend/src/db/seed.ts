import { DEFAULT_USER_ID, DEFAULT_USER_NAME } from "./default-user.js";
import { db, pool } from "./index.js";
import { users } from "./schema.js";

async function main(): Promise<void> {
    try {
        const name = DEFAULT_USER_NAME.trim();

        if (name.length === 0) {
            console.error("El nombre del usuario base no puede estar vacío.");
            process.exitCode = 1;
            return;
        }

        await db
            .insert(users)
            .values({
                id: DEFAULT_USER_ID,
                name,
            })
            .onConflictDoNothing({ target: users.id });

        console.log("Seed del usuario base ejecutado correctamente.");
    } catch {
        console.error("No se pudo ejecutar el seed del usuario base.");
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

void main();
