import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { DomainError } from "../errors/domain-error.js";

export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
): void {
    if (res.headersSent) {
        return;
    }

    if (err instanceof ZodError) {
        res.status(400).json({
            status: "error",
            message: "Solicitud inválida",
            errors: err.issues.map((issue) => ({
                path: issue.path.join("."),
                message: issue.message,
            })),
        });
        return;
    }

    if (err instanceof DomainError) {
        res.status(err.statusCode).json({
            status: "error",
            message: err.message,
        });
        return;
    }

    console.error("Error no controlado capturado por el manejador global.");
    res.status(500).json({
        status: "error",
        message: "Error interno del servidor",
    });
}
