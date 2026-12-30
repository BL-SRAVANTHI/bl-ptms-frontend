import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import LoginPage from "../features/authentication/pages/LoginPage"
import UsersAndAccess from "../features/dashboard/pages/usersandaccess"
import Privacy from "../features/dashboard/pages/privacy"
import AuditAndSecurity from "../features/dashboard/pages/auditandsecurity"

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/users" element={<UsersAndAccess />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/audit" element={<AuditAndSecurity />} />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes