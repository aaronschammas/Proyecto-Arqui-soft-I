import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMisReservas, cancelReserva } from '../../api/reservas'
import { formatFecha, formatPrecio } from '../../utils/format'

const ESTADO_ESTILOS = {
  activa:    'bg-green-100 text-green-700',
  cancelada: 'bg-red-100 text-red-600',
}

export default function MisReservas() {
  const navigate = useNavigate()
  const [reservas, setReservas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [cancelando, setCancelando] = useState(null)
  const [confirmando, setConfirmando] = useState(null)

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await getMisReservas()
        setReservas(data || [])
      } catch {
        setError('No se pudieron cargar las reservas')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  const handleCancelar = async (id) => {
    setCancelando(id)
    try {
      await cancelReserva(id)
      setReservas((prev) =>
        prev.map((r) => r.id === id ? { ...r, estado: 'cancelada' } : r)
      )
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cancelar la reserva')
    } finally {
      setCancelando(null)
      setConfirmando(null)
    }
  }

  const activas   = reservas.filter((r) => r.estado === 'activa')
  const pasadas   = reservas.filter((r) => r.estado === 'cancelada')

  if (cargando) {
    return (
      <div className="space-y-4 max-w-2xl mx-auto">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
            <div className="h-3 bg-gray-200 rounded w-1/4" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Mis Reservas</h1>
        <p className="text-gray-500 text-sm mt-1">
          {reservas.length === 0
            ? 'Todavía no tenés reservas'
            : `${activas.length} activa${activas.length !== 1 ? 's' : ''} · ${pasadas.length} cancelada${pasadas.length !== 1 ? 's' : ''}`}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6">
          {error}
        </div>
      )}

      {reservas.length === 0 && !cargando ? (
        <div className="text-center py-20 text-gray-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mx-auto mb-4 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-lg font-medium text-gray-500">No tenés reservas todavía</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-6 py-2 rounded-lg transition"
          >
            Explorar alojamientos
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {reservas.map((reserva) => {
            const noches = Math.round(
              (new Date(reserva.fecha_fin) - new Date(reserva.fecha_inicio)) / 86400000
            )
            const estaConfirmando = confirmando === reserva.id

            return (
              <div
                key={reserva.id}
                className={`bg-white rounded-2xl border p-5 transition ${
                  reserva.estado === 'cancelada' ? 'border-gray-100 opacity-60' : 'border-gray-100 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900">
                        Alojamiento #{reserva.alojamiento_id}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ESTADO_ESTILOS[reserva.estado]}`}>
                        {reserva.estado.charAt(0).toUpperCase() + reserva.estado.slice(1)}
                      </span>
                    </div>

                    <div className="text-sm text-gray-500 space-y-1 mt-2">
                      <p className="flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {formatFecha(reserva.fecha_inicio)} → {formatFecha(reserva.fecha_fin)}
                      </p>
                      <p className="text-xs text-gray-400">
                        {noches} noche{noches !== 1 ? 's' : ''} · Reserva #{reserva.id}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <button
                      onClick={() => navigate(`/alojamientos/${reserva.alojamiento_id}`)}
                      className="text-xs text-primary-600 hover:underline block mb-3"
                    >
                      Ver alojamiento
                    </button>

                    {reserva.estado === 'activa' && (
                      <>
                        {estaConfirmando ? (
                          <div className="flex flex-col gap-1 items-end">
                            <p className="text-xs text-gray-600 mb-1">¿Confirmás la cancelación?</p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setConfirmando(null)}
                                className="text-xs text-gray-500 border border-gray-300 rounded-lg px-3 py-1 hover:bg-gray-50"
                              >
                                No
                              </button>
                              <button
                                onClick={() => handleCancelar(reserva.id)}
                                disabled={cancelando === reserva.id}
                                className="text-xs text-white bg-red-500 hover:bg-red-600 disabled:bg-red-300 rounded-lg px-3 py-1"
                              >
                                {cancelando === reserva.id ? 'Cancelando...' : 'Sí, cancelar'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmando(reserva.id)}
                            className="text-xs text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 rounded-lg px-3 py-1 transition"
                          >
                            Cancelar reserva
                          </button>
                        )}
                      </>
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
