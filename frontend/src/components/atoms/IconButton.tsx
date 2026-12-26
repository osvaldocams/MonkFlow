import type { ComponentPropsWithRef, ReactNode } from "react"

type IconButtonProps = Omit<ComponentPropsWithRef<"button">, "aria-label" | "children"> & {
    "aria-label": string
    children: ReactNode
}

export function IconButton({ children, className, type = "button", ...props }: IconButtonProps) {
    const baseClasses =
        "inline-flex min-h-11 min-w-11 items-center justify-center rounded-control text-text-primary transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent-calm/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:text-text-disabled disabled:opacity-50 disabled:hover:bg-transparent"

    return (
        <button
            type={type}
            className={className ? `${baseClasses} ${className}` : baseClasses}
            {...props}
        >
            {children}
        </button>
    )
}
