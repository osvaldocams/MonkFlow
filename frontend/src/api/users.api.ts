import apiClient from "../lib/axios"
import { userResponseSchema, type UserResponse } from "../schemas/user.schemas"

export async function fetchCurrentUser(): Promise<UserResponse> {
    const response = await apiClient.get<unknown>("/users/me")

    return userResponseSchema.parse(response.data)
}
