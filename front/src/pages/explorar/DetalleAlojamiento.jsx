import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getAlojamientoById } from '../../api/alojamientos'
import { createReserva } from '../../api/reservas'
import { useAuth } from '../../context/AuthContext'
import { formatPrecio, formatFecha } from '../../utils/format'
import Comentarios from '../../components/Comentarios'

export default function DetalleAlojamiento() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [alojamiento, setAlojamiento] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [fotoActiva, setFotoActiva] = useState(0)
  const [reserva, setReserva] = useState({ fecha_inicio: '', fecha_fin: '' })
  const [reservando, setReservando] = useState(false)
  const [errorReserva, setErrorReserva] = useState('')
  const [exito, setExito] = useState(false)

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await getAlojamientoById(id)
        setAlojamiento(data)
      } catch {
        setError('No se pudo cargar el alojamiento')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [id])

  const handleReserva = async (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    setReservando(true)
    setErrorReserva('')
    try {
      await createReserva({
        alojamiento_id: parseInt(id),
        fecha_inicio: reserva.fecha_inicio,
        fecha_fin: reserva.fecha_fin,
      })
      setExito(true)
      setReserva({ fecha_inicio: '', fecha_fin: '' })
    } catch (err) {
      setErrorReserva(err.response?.data?.error || 'Error al crear la reserva')
    } finally {
      setReservando(false)
    }
  }

  const hoy = new Date().toISOString().split('T')[0]

  if (cargando) {
    return (
      <div className="animate-pulse space-y-4 max-w-4xl mx-auto">
        <div className="h-72 bg-gray-200 rounded-2xl" />
        <div className="h-6 bg-gray-200 rounded w-1/2" />
        <div className="h-4 bg-gray-200 rounded w-1/3" />
      </div>
    )
  }

  if (error || !alojamiento) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p className="text-lg">{error || 'Alojamiento no encontrado'}</p>
        <button onClick={() => navigate('/')} className="mt-4 text-primary-600 underline text-sm">
          Volver al inicio
        </button>
      </div>
    )
  }

  const fotos = alojamiento.fotos || []

  return (
    <div className="max-w-4xl mx-auto">

      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Volver
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">

          <div className="rounded-2xl overflow-hidden bg-gray-100 h-72">
            {fotos.length > 0 ? (
              <img src={fotos[fotoActiva]} alt={alojamiento.nombre} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-20 h-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                </svg>
              </div>
            )}
          </div>

          {fotos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {fotos.map((foto, i) => (
                <button key={i} onClick={() => setFotoActiva(i)}
                  className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition ${i === fotoActiva ? 'border-primary-500' : 'border-transparent'}`}>
                  <img src={foto} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl font-bold text-gray-900">{alojamiento.nombre}</h1>
              {alojamiento.disponible
                ? <span className="shrink-0 text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">Disponible</span>
                : <span className="shrink-0 text-sm bg-red-100 text-red-600 px-3 py-1 rounded-full">No disponible</span>
              }
            </div>

            {alojamiento.ciudad && (
              <p className="text-gray-500 flex items-center gap-1 mt-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {alojamiento.ciudad}{alojamiento.direccion && ` · ${alojamiento.direccion}`}
              </p>
            )}

            <p className="text-2xl font-bold text-primary-600 mt-4">
              {formatPrecio(alojamiento.precio_noche)}
              <span className="text-base font-normal text-gray-400"> / noche</span>
            </p>

            {alojamiento.capacidad > 1 && (
              <p className="text-sm text-gray-500 mt-1">
                🏨 {alojamiento.capacidad} unidades disponibles
              </p>
            )}
          </div>

          {alojamiento.amenities?.length > 0 && (
            <div>
              <h2 className="font-semibold text-gray-800 mb-3">Comodidades</h2>
              <div className="flex flex-wrap gap-2">
                {alojamiento.amenities.map((a) => (
                  <span key={a} className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full">{a}</span>
                ))}
              </div>
            </div>
          )}

          <Comentarios alojamientoID={parseInt(id)} />

        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-6">
            <h2 className="font-semibold text-gray-800 mb-4">Reservar</h2>

            {exito ? (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="font-medium text-gray-800">¡Reserva confirmada!</p>
                <p className="text-sm text-gray-500 mt-1">Podés verla en Mis Reservas</p>
                <button onClick={() => navigate('/mis-reservas')}
                  className="mt-4 w-full text-sm text-primary-600 border border-primary-300 rounded-lg py-2 hover:bg-primary-50 transition">
                  Ver mis reservas
                </button>
                <button onClick={() => setExito(false)}
                  className="mt-2 w-full text-sm text-gray-500 hover:text-gray-700">
                  Hacer otra reserva
                </button>
              </div>
            ) : (
              <form onSubmit={handleReserva} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Fecha entrada</label>
                  <input type="date" value={reserva.fecha_inicio} min={hoy}
                    onChange={(e) => setReserva({ ...reserva, fecha_inicio: e.target.value })}
                    required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Fecha salida</label>
                  <input type="date" value={reserva.fecha_fin} min={reserva.fecha_inicio || hoy}
                    onChange={(e) => setReserva({ ...reserva, fecha_fin: e.target.value })}
                    required className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>

                {reserva.fecha_inicio && reserva.fecha_fin && (() => {
                  const noches = Math.round((new Date(reserva.fecha_fin) - new Date(reserva.fecha_inicio)) / 86400000)
                  return noches > 0 ? (
                    <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 space-y-1">
                      <div className="flex justify-between"><span>Entrada</span><span className="font-medium">{formatFecha(reserva.fecha_inicio)}</span></div>
                      <div className="flex justify-between"><span>Salida</span><span className="font-medium">{formatFecha(reserva.fecha_fin)}</span></div>
                      <div className="flex justify-between border-t border-gray-200 pt-1 mt-1 font-semibold text-gray-800">
                        <span>Total ({noches} noche{noches !== 1 ? 's' : ''})</span>
                        <span>{formatPrecio(noches * alojamiento.precio_noche)}</span>
                      </div>
                    </div>
                  ) : null
                })()}

                {errorReserva && (
                  <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-2">{errorReserva}</div>
                )}

                {!alojamiento.disponible
                  ? <p className="text-center text-sm text-red-500">Este alojamiento no está disponible</p>
                  : <button type="submit" disabled={reservando}
                      className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-medium py-2.5 rounded-lg transition text-sm">
                      {reservando ? 'Reservando...' : user ? 'Confirmar reserva' : 'Iniciar sesión para reservar'}
                    </button>
                }
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
