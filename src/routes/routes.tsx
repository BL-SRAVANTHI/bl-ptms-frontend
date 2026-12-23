import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from '../features/authentication/pages/LoginPage'
import DashboardLayout from '../features/dashboard/pages/layout/Layout'

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Navigate to='/login' replace />} />
        <Route path='/login' element={<LoginPage />} />
        <Route path='/dashboard-layout' element={<DashboardLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
