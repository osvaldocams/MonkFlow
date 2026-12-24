import type { ReactNode } from "react"

type BadgeVariant = "success" | "warning" | "error"

type BadgeProps = {
    variant: BadgeVariant
    children: ReactNode
}

const variantClasses: Record<BadgeVariant, string> = {
    success: "bg-status-success/10 border border-status-success/30 text-status-success",
    warning: "bg-status-warning/10 border border-status-warning/30 text-status-warning",
    error: "bg-status-error/10 border border-status-error/30 text-status-error",
}

export function Badge({ variant, children }: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-control px-2.5 py-0.5 text-xs font-medium md:text-sm ${variantClasses[variant]}`}
        >
            {children}
        </span>
    )
}
