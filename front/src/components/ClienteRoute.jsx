import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ClienteRoute() {
  const { user, activeMode, loading } = useAuth()

  if (loading) return null

  if (!user) return <Navigate to="/login" replace />

  const esCliente =
    user.role === 'cliente' ||
    (user.role === 'super' && activeMode === 'cliente')

  return esCliente ? <Outlet /> : <Navigate to="/" replace />
}
