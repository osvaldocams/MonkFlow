import { pool } from "./index.js";

async function main(): Promise<void> {
    try {
        await pool.query("SELECT 1");
        console.log("Conexión a PostgreSQL verificada correctamente.");
    } catch (error) {
        const message = error instanceof Error ? error.message : "Error desconocido";
        console.error("No se pudo verificar la conexión a PostgreSQL:", message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

void main();
