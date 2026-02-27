import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getComentarios, createComentario } from '../api/comentarios'
import { useAuth } from '../context/AuthContext'
import { formatFecha } from '../utils/format'
import Estrellas from './Estrellas'

export default function Comentarios({ alojamientoID }) {
  const { user, activeMode } = useAuth()
  const navigate = useNavigate()

  const [comentarios, setComentarios] = useState([])
  const [promedio, setPromedio] = useState(0)
  const [total, setTotal] = useState(0)
  const [cargando, setCargando] = useState(true)

  const [texto, setTexto] = useState('')
  const [valoracion, setValoracion] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState(false)

  const esCliente = user?.role === 'cliente' ||
    (user?.role === 'super' && activeMode === 'cliente')

  const cargar = useCallback(async () => {
    try {
      const { data } = await getComentarios(alojamientoID)
      setComentarios(data.comentarios || [])
      setPromedio(data.promedio || 0)
      setTotal(data.total || 0)
    } catch {
      setComentarios([])
    } finally {
      setCargando(false)
    }
  }, [alojamientoID])

  useEffect(() => {
    cargar()
  }, [cargar])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (valoracion === 0) {
      setError('Seleccioná una valoración de 1 a 5 estrellas')
      return
    }
    if (texto.trim().length < 3) {
      setError('El comentario debe tener al menos 3 caracteres')
      return
    }
    setEnviando(true)
    setError('')
    try {
      await createComentario(alojamientoID, { texto: texto.trim(), valoracion })
      setTexto('')
      setValoracion(0)
      setExito(true)
      await cargar()
      setTimeout(() => setExito(false), 4000)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar el comentario')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="mt-10">
      <div className="flex items-center gap-4 mb-6">
        <h2 className="text-xl font-bold text-gray-900">Comentarios</h2>
        {total > 0 && (
          <div className="flex items-center gap-2">
            <Estrellas valor={promedio} size="sm" />
            <span className="text-sm text-gray-600 font-medium">
              {promedio.toFixed(1)} ({total} {total === 1 ? 'valoración' : 'valoraciones'})
            </span>
          </div>
        )}
      </div>

      {esCliente && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
          <h3 className="font-semibold text-gray-800 mb-4">Dejá tu comentario</h3>

          {exito && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3 mb-4">
              ¡Comentario publicado correctamente!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valoración
              </label>
              <div className="flex items-center gap-2">
                <Estrellas valor={valoracion} onClick={setValoracion} size="lg" />
                {valoracion > 0 && (
                  <span className="text-sm text-gray-500 ml-1">
                    {['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente'][valoracion]}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Comentario
              </label>
              <textarea
                value={texto}
                onChange={(e) => { setTexto(e.target.value); setError('') }}
                placeholder="Contá tu experiencia en este alojamiento..."
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition"
            >
              {enviando ? 'Publicando...' : 'Publicar comentario'}
            </button>
          </form>
        </div>
      )}

      {!user && (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mb-8 text-center">
          <p className="text-sm text-gray-600">
            <button onClick={() => navigate('/login')} className="text-primary-600 font-medium hover:underline">
              Iniciá sesión
            </button>{' '}
            para dejar un comentario
          </p>
        </div>
      )}

      {cargando ? (
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse space-y-2">
              <div className="h-3 bg-gray-200 rounded w-1/4" />
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : comentarios.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg">Todavía no hay comentarios</p>
          <p className="text-sm mt-1">¡Sé el primero en comentar!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comentarios.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold text-sm shrink-0">
                    {c.user_email?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{c.user_email}</p>
                    <p className="text-xs text-gray-400">{formatFecha(c.created_at)}</p>
                  </div>
                </div>
                <Estrellas valor={c.valoracion} size="sm" />
              </div>
              <p className="text-sm text-gray-700 mt-3 leading-relaxed">{c.texto}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
