import type { NextFunction, Request, Response } from "express";
import { userResponseSchema, type UserResponse } from "../schemas/user.schema.js";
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

        const parsed = userResponseSchema.safeParse(payload);

        if (!parsed.success) {
            // Un fallo al validar la respuesta propia es una inconsistencia interna,
            // no una entrada externa inválida: se lanza un Error genérico para que el
            // errorHandler responda 500 sin mapearlo a 400 ni exponer detalles del contrato.
            throw new Error("Respuesta de usuario inválida");
        }

        res.status(200).json(parsed.data);
    } catch (error) {
        next(error);
    }
}
