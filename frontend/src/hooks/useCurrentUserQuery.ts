import { useQuery } from "@tanstack/react-query"
import { fetchCurrentUser } from "../api/users.api"

export function useCurrentUserQuery() {
    return useQuery({
        queryKey: ["users", "me"],
        queryFn: fetchCurrentUser,
        retry: 1,
    })
}
