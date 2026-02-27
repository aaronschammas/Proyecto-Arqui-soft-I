import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createAlojamientoGestor } from '../../api/gestor'
import FormAlojamiento from '../../components/FormAlojamiento'

const INICIAL = {
  nombre: '',
  precio_noche: '',
  capacidad: 1,
  ciudad: '',
  direccion: '',
  fotos: [],
  amenities: [],
}

export default function CrearAlojamiento() {
  const navigate = useNavigate()
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (datos) => {
    setCargando(true)
    setError('')
    try {
      await createAlojamientoGestor(datos)
      navigate('/gestor')
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear el alojamiento')
    } finally {
      setCargando(false)
    }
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
        <h1 className="text-2xl font-bold text-gray-900">Nuevo alojamiento</h1>
        <p className="text-gray-500 text-sm mt-1">Completá los datos para publicar tu propiedad</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <FormAlojamiento
          inicial={INICIAL}
          onSubmit={handleSubmit}
          cargando={cargando}
          error={error}
        />
      </div>
    </div>
  )
}
