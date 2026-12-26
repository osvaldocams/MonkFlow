export function Logo() {
    return (
        <span role="img" aria-label="MonkFlow" className="inline-flex items-center gap-2 text-text-primary">
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-7 w-7"
            >
                <path d="M12 3c2.5 2.7 3.8 5.4 3.8 8.1 0 2.7-1.3 5-3.8 7.2-2.5-2.2-3.8-4.5-3.8-7.2C8.2 8.4 9.5 5.7 12 3Z" />
                <path d="M12 18.3c-3.3 0-5.8-1.2-7.5-3.5 2.3-.6 4.3-.2 6 .9" />
                <path d="M12 18.3c3.3 0 5.8-1.2 7.5-3.5-2.3-.6-4.3-.2-6 .9" />
            </svg>
            <span aria-hidden="true" className="text-lg font-semibold tracking-tight md:text-xl">
                MonkFlow
            </span>
        </span>
    )
}
