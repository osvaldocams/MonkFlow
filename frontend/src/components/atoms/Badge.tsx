import type { ReactNode } from "react"

type BadgeVariant = "success" | "warning" | "error"

type BadgeProps = {
    variant: BadgeVariant
    children: ReactNode
}

const variantClasses: Record<BadgeVariant, string> = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    error: "bg-red-50 text-red-700 border-red-200",
}

export function Badge({ variant, children }: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]}`}
        >
            {children}
        </span>
    )
}
