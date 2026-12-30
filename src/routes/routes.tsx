
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import LoginPage from '../features/authentication/pages/login/LoginPage'

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path='/'
          element={<Navigate to='/login' replace />}
        />

        <Route
          path='/login'
          element={<LoginPage />}
        />

        <Route
          path='/auth/callback'
          element={<LoginPage />}
        />

        <Route
          path='*'
          element={<Navigate to='/login' replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
