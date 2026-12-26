import { BrowserRouter, Route, Routes } from "react-router-dom"
import { AppShell } from "./components/templates/AppShell"
import DashboardPage from "./pages/DashboardPage"
import MovementsPage from "./pages/MovementsPage"
import SettingsPage from "./pages/SettingsPage"
import SystemStatusPage from "./pages/SystemStatusPage"

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<AppShell />}>
                    <Route path="/" element={<SystemStatusPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/movimientos" element={<MovementsPage />} />
                    <Route path="/configuracion" element={<SettingsPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}
