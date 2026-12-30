import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

type RequestPart = "body" | "params" | "query";

export function validate<T>(schema: ZodType<T>, part: RequestPart = "body") {
    return (req: Request, res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req[part]);

        if (!result.success) {
            res.status(400).json({
                status: "error",
                message: "Solicitud inválida",
                errors: result.error.issues.map((issue) => ({
                    path: issue.path.join("."),
                    message: issue.message,
                })),
            });
            return;
        }

        Object.assign(req, { [part]: result.data });
        next();
    };
}
