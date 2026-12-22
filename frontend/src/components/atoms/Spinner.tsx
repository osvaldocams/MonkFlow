export function Spinner() {
    return (
        <div role="status" aria-label="Cargando" className="inline-flex items-center gap-2 text-slate-600">
            <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700"
            />
            <span className="sr-only">Cargando...</span>
        </div>
    )
}
