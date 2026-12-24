type UserFooterProps = {
    userName: string
}

export function UserFooter({ userName }: UserFooterProps) {
    const initial = userName.trim().charAt(0).toUpperCase() || "?"

    return (
        <div className="flex items-center gap-3 border-t border-border-subtle pt-4">
            <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-calm/10 text-sm font-semibold text-accent-calm md:text-base"
            >
                {initial}
            </span>
            <span className="truncate text-sm font-medium text-text-primary md:text-base">{userName}</span>
        </div>
    )
}
