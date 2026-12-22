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
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-800">Estado del sistema</h2>
            <dl className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-sm text-slate-600">API</dt>
                    <dd>
                        <Badge variant={apiStatus === "connected" ? "success" : "error"}>
                            {statusLabels[apiStatus]}
                        </Badge>
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-sm text-slate-600">Base de datos</dt>
                    <dd>
                        <Badge variant={databaseStatus === "connected" ? "success" : "error"}>
                            {statusLabels[databaseStatus]}
                        </Badge>
                    </dd>
                </div>
            </dl>
            {timestamp ? (
                <p className="mt-4 text-xs text-slate-500 tabular-nums">
                    Última comprobación: {timestamp}
                </p>
            ) : null}
        </article>
    )
}
