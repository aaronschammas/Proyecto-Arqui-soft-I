import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAlojamientosGestor, deleteAlojamientoGestor } from '../../api/gestor'
import { formatPrecio } from '../../utils/format'

export default function PanelGestor() {
  const navigate = useNavigate()
  const [alojamientos, setAlojamientos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [eliminando, setEliminando] = useState(null)
  const [confirmando, setConfirmando] = useState(null)

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await getAlojamientosGestor()
        setAlojamientos(data || [])
      } catch {
        setError('No se pudieron cargar los alojamientos')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  const handleEliminar = async (id) => {
    setEliminando(id)
    try {
      await deleteAlojamientoGestor(id)
      setAlojamientos((prev) => prev.filter((a) => a.id !== id))
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar el alojamiento')
    } finally {
      setEliminando(null)
      setConfirmando(null)
    }
  }

  if (cargando) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-3 bg-gray-200 rounded w-1/4" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Alojamientos</h1>
          <p className="text-gray-500 text-sm mt-1">
            {alojamientos.length === 0
              ? 'Todavía no publicaste ningún alojamiento'
              : `${alojamientos.length} alojamiento${alojamientos.length !== 1 ? 's' : ''} publicado${alojamientos.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={() => navigate('/gestor/nuevo')}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo alojamiento
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6">
          {error}
        </div>
      )}

      {alojamientos.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mx-auto mb-4 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          </svg>
          <p className="text-lg font-medium text-gray-500">Todavía no tenés alojamientos</p>
          <p className="text-sm text-gray-400 mt-1">Publicá tu primera propiedad para empezar</p>
          <button
            onClick={() => navigate('/gestor/nuevo')}
            className="mt-4 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-6 py-2 rounded-lg transition"
          >
            Publicar alojamiento
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {alojamientos.map((a) => {
            const estaConfirmando = confirmando === a.id
            return (
              <div key={a.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900 truncate">{a.nombre}</h3>
                      {a.disponible ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Disponible</span>
                      ) : (
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">No disponible</span>
                      )}
                    </div>
                    <p className="text-primary-600 font-semibold text-sm mt-1">
                      {formatPrecio(a.precio_noche)}
                      <span className="text-gray-400 font-normal"> / noche</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">ID #{a.id}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => navigate(`/alojamientos/${a.id}`)}
                      className="text-xs text-gray-500 border border-gray-200 hover:border-gray-400 rounded-lg px-3 py-1.5 transition"
                    >
                      Ver
                    </button>
                    <button
                      onClick={() => navigate(`/gestor/editar/${a.id}`)}
                      className="text-xs text-primary-600 border border-primary-200 hover:border-primary-400 rounded-lg px-3 py-1.5 transition"
                    >
                      Editar
                    </button>

                    {estaConfirmando ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setConfirmando(null)}
                          className="text-xs text-gray-500 border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50"
                        >
                          No
                        </button>
                        <button
                          onClick={() => handleEliminar(a.id)}
                          disabled={eliminando === a.id}
                          className="text-xs text-white bg-red-500 hover:bg-red-600 disabled:bg-red-300 rounded-lg px-2 py-1.5"
                        >
                          {eliminando === a.id ? '...' : 'Sí'}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmando(a.id)}
                        className="text-xs text-red-500 border border-red-200 hover:border-red-400 rounded-lg px-3 py-1.5 transition"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
