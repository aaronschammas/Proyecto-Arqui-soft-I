import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function GestorRoute() {
  const { user, activeMode, loading } = useAuth()

  if (loading) return null

  const esGestor = user?.role === 'gestor' ||
    user?.role === 'super' && activeMode === 'gestor'

  return esGestor ? <Outlet /> : <Navigate to="/" replace />
}
