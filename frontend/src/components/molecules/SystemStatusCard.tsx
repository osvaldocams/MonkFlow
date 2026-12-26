import { Badge } from "../atoms/Badge"

type ConnectionStatus = "connected" | "disconnected"

type SystemStatusCardProps = {
    apiStatus: ConnectionStatus
    databaseStatus: ConnectionStatus
    timestamp?: string
}

const statusLabels: Record<ConnectionStatus, string> = {
    connected: "Conectado",
    disconnected: "Desconectado",
}

export function SystemStatusCard({ apiStatus, databaseStatus, timestamp }: SystemStatusCardProps) {
    return (
        <article className="rounded-panel border border-border-subtle bg-surface-raised p-6">
            <h2 className="text-text-primary">Detalle de conexión</h2>
            <dl className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-sm text-text-muted md:text-base">API</dt>
                    <dd>
                        <Badge variant={apiStatus === "connected" ? "success" : "error"}>
                            {statusLabels[apiStatus]}
                        </Badge>
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-sm text-text-muted md:text-base">Base de datos</dt>
                    <dd>
                        <Badge variant={databaseStatus === "connected" ? "success" : "error"}>
                            {statusLabels[databaseStatus]}
                        </Badge>
                    </dd>
                </div>
            </dl>
            {timestamp ? (
                <p className="mt-4 text-xs text-text-muted tabular-nums md:text-sm">
                    Última comprobación: {timestamp}
                </p>
            ) : null}
        </article>
    )
}
