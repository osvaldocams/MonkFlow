import type { ReactNode } from "react"
import { Badge } from "../components/atoms/Badge"
import { Spinner } from "../components/atoms/Spinner"
import { SystemStatusCard } from "../components/molecules/SystemStatusCard"
import { useHealthQuery } from "../hooks/useHealthQuery"

export default function SystemStatusPage() {
    const { data, isError, isPending } = useHealthQuery()

    let content: ReactNode

    if (isPending) {
        content = <Spinner />
    } else if (isError || !data) {
        content = <Badge variant="error">Sin conexión con el servidor</Badge>
    } else {
        content = (
            <SystemStatusCard
                apiStatus="connected"
                databaseStatus={data.database}
                timestamp={data.timestamp}
            />
        )
    }

    return (
        <section aria-labelledby="system-status-heading" className="space-y-4">
            <h1 id="system-status-heading" className="text-text-primary">
                Estado del sistema
            </h1>
            {content}
        </section>
    )
}
