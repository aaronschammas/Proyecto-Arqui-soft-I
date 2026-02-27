import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getAlojamientoById } from '../../api/alojamientos'
import { updateAlojamientoGestor } from '../../api/gestor'
import FormAlojamiento from '../../components/FormAlojamiento'

export default function EditarAlojamiento() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [inicial, setInicial] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [cargandoDatos, setCargandoDatos] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await getAlojamientoById(id)
        setInicial({
          nombre:       data.nombre       || '',
          precio_noche: data.precio_noche || '',
          capacidad:    data.capacidad    || 1,
          ciudad:       data.ciudad       || '',
          direccion:    data.direccion    || '',
          disponible:   data.disponible   ?? true,
          fotos:        data.fotos        || [],
          amenities:    data.amenities    || [],
        })
      } catch {
        setError('No se pudo cargar el alojamiento')
      } finally {
        setCargandoDatos(false)
      }
    }
    cargar()
  }, [id])

  const handleSubmit = async (datos) => {
    setCargando(true)
    setError('')
    try {
      await updateAlojamientoGestor(id, datos)
      navigate('/gestor')
    } catch (err) {
      setError(err.response?.data?.error || 'Error al actualizar el alojamiento')
    } finally {
      setCargando(false)
    }
  }

  if (cargandoDatos) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
        <div className="h-5 bg-gray-200 rounded w-1/4" />
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-10 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-10 bg-gray-200 rounded" />
        </div>
      </div>
    )
  }

  if (error && !inicial) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p>{error}</p>
        <button onClick={() => navigate('/gestor')} className="mt-4 text-primary-600 underline text-sm">
          Volver al panel
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate('/gestor')}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Volver al panel
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Editar alojamiento</h1>
        <p className="text-gray-500 text-sm mt-1">Modificá los datos de tu propiedad</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {inicial && (
          <FormAlojamiento
            inicial={inicial}
            onSubmit={handleSubmit}
            cargando={cargando}
            error={error}
          />
        )}
      </div>
    </div>
  )
}
