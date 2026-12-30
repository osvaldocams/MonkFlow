import axios from "axios"
import { z } from "zod"

const apiErrorIssueSchema = z.object({
    path: z.string(),
    message: z.string(),
})

const apiErrorBodySchema = z.object({
    status: z.literal("error"),
    message: z.string().min(1),
    errors: z.array(apiErrorIssueSchema).optional(),
})

export type ApiErrorIssue = z.infer<typeof apiErrorIssueSchema>

type ApiErrorOptions = {
    status?: number
    issues?: ApiErrorIssue[]
}

export class ApiError extends Error {
    readonly status: number | null
    readonly issues: ApiErrorIssue[]

    constructor(message: string, options: ApiErrorOptions = {}) {
        super(message)
        this.name = "ApiError"
        this.status = options.status ?? null
        this.issues = options.issues ?? []
    }
}

function parseErrorBody(data: unknown): { message: string; issues: ApiErrorIssue[] } | null {
    const result = apiErrorBodySchema.safeParse(data)

    if (!result.success) {
        return null
    }

    return {
        message: result.data.message,
        issues: result.data.errors ?? [],
    }
}

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
    timeout: 5000,
    withCredentials: false,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
})

apiClient.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isAxiosError(error)) {
            if (error.code === "ECONNABORTED") {
                return Promise.reject(
                    new ApiError("La solicitud tardó demasiado. Inténtalo de nuevo."),
                )
            }

            if (error.response) {
                const status = error.response.status
                const body = parseErrorBody(error.response.data)

                if (status >= 500 || !body) {
                    return Promise.reject(
                        new ApiError("El servidor no pudo completar la solicitud.", {
                            status,
                        }),
                    )
                }

                return Promise.reject(
                    new ApiError(body.message, {
                        status,
                        issues: body.issues,
                    }),
                )
            }

            return Promise.reject(new ApiError("No se pudo conectar con el servidor."))
        }

        return Promise.reject(new ApiError("Ocurrió un error inesperado de conexión."))
    },
)

export default apiClient
