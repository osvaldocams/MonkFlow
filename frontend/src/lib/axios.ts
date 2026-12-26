import axios from "axios"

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
                return Promise.reject(new Error("La solicitud tardó demasiado. Inténtalo de nuevo."))
            }

            if (error.response) {
                return Promise.reject(new Error("El servidor no pudo completar la solicitud."))
            }

            return Promise.reject(new Error("No se pudo conectar con el servidor."))
        }

        return Promise.reject(new Error("Ocurrió un error inesperado de conexión."))
    },
)

export default apiClient
