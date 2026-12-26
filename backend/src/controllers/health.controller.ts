import { sql } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../db/index.js";

export async function getHealth(_req: Request, res: Response): Promise<void> {
    try {
        await db.execute(sql`SELECT 1`);
        res.status(200).json({
            status: "ok",
            database: "connected",
            timestamp: new Date().toISOString(),
        });
    } catch {
        res.status(503).json({
            status: "error",
            database: "disconnected",
            timestamp: new Date().toISOString(),
        });
    }
}
