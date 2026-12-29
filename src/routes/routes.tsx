import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import LoginPage from "../features/authentication/pages/LoginPage"
import UsersAndAccess from "../features/dashboard/pages/usersandaccess"

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/users" element={<UsersAndAccess />} />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes