import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import './index.css'

import Landing    from './pages/Landing'
import Login    from './pages/Login'
import Register from './pages/Register'
import Onboard  from './pages/Onboard'
import Share    from './pages/Share'
import Chat       from './pages/Chat'
import Passport   from './pages/Passport'
import Dashboard  from './pages/Dashboard'


function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh' }}><div className="spinner" /></div>
  return user ? children : <Navigate to="/auth" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/"             element={<Landing />} />
      <Route path="/login"        element={<Login />} />
      <Route path="/register"     element={<Register />} />
      <Route path="/share/:token" element={<Share />} />
      <Route path="/onboard"      element={<PrivateRoute><Onboard /></PrivateRoute>} />
      <Route path="/chat"         element={<PrivateRoute><Chat /></PrivateRoute>} />
      <Route path="/passport"     element={<PrivateRoute><Passport /></PrivateRoute>} />
      <Route path="/dashboard"    element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="*"             element={<Navigate to="/" replace />} />
    </Routes>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)