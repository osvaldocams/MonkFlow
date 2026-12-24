export function Spinner() {
    return (
        <div role="status" aria-label="Cargando" className="inline-flex items-center gap-2 text-accent-calm">
            <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-border-subtle border-t-accent-calm motion-reduce:animate-none"
            />
            <span className="sr-only">Cargando...</span>
        </div>
    )
}
