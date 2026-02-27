import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, activeMode, logout, switchMode } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleSwitch = async () => {
    try {
      const nuevoModo = await switchMode()
      if (nuevoModo === 'gestor') {
        navigate('/gestor')
      } else {
        navigate('/')
      }
    } catch {
      alert('Error al cambiar de modo, intentá de nuevo')
    }
  }

  const esGestor = user?.role === 'gestor' ||
    (user?.role === 'super' && activeMode === 'gestor')

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">

        <Link to="/" className="text-xl font-bold text-primary-600">
          StayHub
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm text-gray-600 hover:text-primary-600">
            Explorar
          </Link>

          {user && activeMode !== 'gestor' && (
            <Link to="/mis-reservas" className="text-sm text-gray-600 hover:text-primary-600">
              Mis Reservas
            </Link>
          )}

          {esGestor && (
            <Link to="/gestor" className="text-sm text-gray-600 hover:text-primary-600">
              Panel Gestor
            </Link>
          )}

          {user?.role === 'super' && (
            <button
              onClick={handleSwitch}
              className="flex items-center gap-2 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium hover:bg-purple-200 transition"
            >
              <span className={`w-4 h-4 rounded-full transition-colors ${activeMode === 'gestor' ? 'bg-purple-500' : 'bg-blue-400'}`} />
              Modo: {activeMode === 'gestor' ? 'Gestor' : 'Cliente'}
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">{user.email}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Salir
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm text-gray-600 hover:text-primary-600">
                Iniciar sesión
              </Link>
              <Link
                to="/register"
                className="text-sm bg-primary-600 text-white px-4 py-1.5 rounded-lg hover:bg-primary-700 transition"
              >
                Registrarse
              </Link>
            </div>
          )}
        </div>

      </div>
    </nav>
  )
}
