import type { NextFunction, Request, Response } from "express";
import type { UserResponse } from "../schemas/user.schema.js";
import { getCurrentUser } from "../services/users.service.js";

export async function getMe(
    _req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const user = await getCurrentUser();

        if (user === null) {
            res.status(404).json({
                status: "error",
                message: "Usuario no encontrado",
            });
            return;
        }

        const payload: UserResponse = {
            id: user.id,
            name: user.name,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
        };

        res.status(200).json(payload);
    } catch (error) {
        next(error);
    }
}
