import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import LoginPage from "../features/authentication/pages/LoginPage"
import UsersAndAccess from "../features/dashboard/pages/usersandaccess"
import Privacy from "../features/dashboard/pages/privacy"

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/users" element={<UsersAndAccess />} />
                <Route path="/privacy" element={<Privacy />} />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes