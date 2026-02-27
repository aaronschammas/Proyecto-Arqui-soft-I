import { useState, useEffect, useCallback } from 'react'
import { getAlojamientos } from '../../api/alojamientos'
import AlojamientoCard from '../../components/AlojamientoCard'

const filtrosIniciales = {
  ciudad: '',
  precio_max: '',
  fecha_inicio: '',
  fecha_fin: '',
  valoracion_min: '',
}

const OPCIONES_VALORACION = [
  { valor: '',  label: 'Cualquier valoración' },
  { valor: '4', label: '★★★★ 4 o más' },
  { valor: '3', label: '★★★  3 o más' },
  { valor: '2', label: '★★   2 o más' },
  { valor: '1', label: '★    1 o más' },
]

export default function Home() {
  const [alojamientos, setAlojamientos] = useState([])
  const [filtros, setFiltros] = useState(filtrosIniciales)
  const [buscando, setBuscando] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargar = useCallback(async (params = {}) => {
    setCargando(true)
    setError('')
    try {
      const limpios = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== '' && v !== null)
      )
      const { data } = await getAlojamientos(limpios)
      setAlojamientos(data || [])
    } catch {
      setError('No se pudieron cargar los alojamientos')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const handleChange = (e) => {
    setFiltros({ ...filtros, [e.target.name]: e.target.value })
  }

  const handleBuscar = (e) => {
    e.preventDefault()
    setBuscando(true)
    cargar(filtros).finally(() => setBuscando(false))
  }

  const handleLimpiar = () => {
    setFiltros(filtrosIniciales)
    cargar()
  }

  const hayFiltros = Object.values(filtros).some((v) => v !== '')

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Encontrá tu próximo alojamiento</h1>
        <p className="text-gray-500 mt-1">Explorá hoteles y departamentos disponibles</p>
      </div>

      <form
        onSubmit={handleBuscar}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Ciudad</label>
            <input
              type="text"
              name="ciudad"
              value={filtros.ciudad}
              onChange={handleChange}
              placeholder="Ej: Buenos Aires"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Precio máximo / noche</label>
            <input
              type="number"
              name="precio_max"
              value={filtros.precio_max}
              onChange={handleChange}
              placeholder="Ej: 50000"
              min="0"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Valoración mínima</label>
            <div className="relative">
              <select
                name="valoracion_min"
                value={filtros.valoracion_min}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none bg-white"
              >
                {OPCIONES_VALORACION.map((op) => (
                  <option key={op.valor} value={op.valor}>{op.label}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Fecha entrada</label>
            <input
              type="date"
              name="fecha_inicio"
              value={filtros.fecha_inicio}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Fecha salida</label>
            <input
              type="date"
              name="fecha_fin"
              value={filtros.fecha_fin}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 mt-4">
          <button
            type="submit"
            disabled={buscando}
            className="bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white text-sm font-medium px-6 py-2 rounded-lg transition"
          >
            {buscando ? 'Buscando...' : 'Buscar'}
          </button>

          {hayFiltros && (
            <button
              type="button"
              onClick={handleLimpiar}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6">
          {error}
        </div>
      )}

      {cargando ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="h-48 bg-gray-200" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-4 bg-gray-200 rounded w-1/3 mt-3" />
              </div>
            </div>
          ))}
        </div>
      ) : alojamientos.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mx-auto mb-4 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          </svg>
          <p className="text-lg font-medium text-gray-500">No se encontraron alojamientos</p>
          {hayFiltros && (
            <p className="text-sm mt-1">
              Probá con otros filtros o{' '}
              <button onClick={handleLimpiar} className="text-primary-600 underline">
                limpiá la búsqueda
              </button>
            </p>
          )}
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">
            {alojamientos.length} alojamiento{alojamientos.length !== 1 ? 's' : ''} encontrado{alojamientos.length !== 1 ? 's' : ''}
            {filtros.valoracion_min && (
              <span className="ml-2 text-yellow-500 font-medium">
                · {filtros.valoracion_min}★ o más
              </span>
            )}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {alojamientos.map((a) => (
              <AlojamientoCard key={a.id} alojamiento={a} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
