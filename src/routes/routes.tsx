import LoginPage from '../features/authentication/pages/login/LoginPage'
import DashboardLayout from '../features/dashboard/pages/layout/Layout'

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Navigate to='/login' replace />} />
        <Route path='/dashboard-layout' element={<DashboardLayout />} />

        <Route path='/login' element={<LoginPage />} />

        <Route path='/auth/callback' element={<LoginPage />} />

        <Route path='*' element={<Navigate to='/login' replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
