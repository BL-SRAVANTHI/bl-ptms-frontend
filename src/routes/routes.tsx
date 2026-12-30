import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import LoginPage from "../features/authentication/pages/LoginPage"

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes