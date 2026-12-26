import apiClient from "../lib/axios"
import { healthResponseSchema, type HealthResponse } from "../schemas/health.schemas"

export async function fetchHealth(): Promise<HealthResponse> {
    const response = await apiClient.get<unknown>("/health")

    return healthResponseSchema.parse(response.data)
}
