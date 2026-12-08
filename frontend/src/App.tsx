import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Login } from './components/Login'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/auth-context'
import { AdminPanel } from './pages/AdminPanel'
import { OAuthCallback } from './pages/OAuthCallback'
import { SalaryDashboard } from './pages/SalaryDashboard'

function PortalRoutes() {
  const { isAuthenticated, user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route path="/oauth/callback" element={<OAuthCallback />} />
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <SalaryDashboard />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      {/* RBAC on the client: only ADMIN can open /admin (the backend also returns 403) */}
      <Route
        path="/admin"
        element={
          !isAuthenticated ? (
            <Navigate to="/login" replace />
          ) : isAdmin ? (
            <AdminPanel />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? '/' : '/login'} replace />}
      />
    </Routes>
  )
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PortalRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
