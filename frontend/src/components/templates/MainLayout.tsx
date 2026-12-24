import type { ReactNode } from "react"
import { Header } from "../organisms/Header"

type MainLayoutProps = {
    children: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
    return (
        <div className="min-h-screen bg-surface-base text-text-primary">
            <Header />
            <main className="mx-auto max-w-content px-4 py-8">{children}</main>
        </div>
    )
}
