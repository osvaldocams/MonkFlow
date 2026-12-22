import type { ReactNode } from "react"
import { Header } from "../organisms/Header"

type MainLayoutProps = {
    children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-800">
            <Header />
            <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
        </div>
    )
}
