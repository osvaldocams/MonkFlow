import type { ReactNode } from "react"
import { Badge } from "../components/atoms/Badge"
import { Spinner } from "../components/atoms/Spinner"
import { SystemStatusCard } from "../components/molecules/SystemStatusCard"
import { MainLayout } from "../components/templates/MainLayout"
import { useHealthQuery } from "../hooks/useHealthQuery"

export default function HomePage() {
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
        <MainLayout>
            <section aria-labelledby="system-status-heading" className="space-y-4">
                <h2 id="system-status-heading" className="text-lg font-semibold text-slate-800">
                    Bienvenido a MonkFlow
                </h2>
                {content}
            </section>
        </MainLayout>
    )
}
