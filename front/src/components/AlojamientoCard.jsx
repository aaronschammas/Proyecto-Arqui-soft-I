import { Link } from 'react-router-dom'
import { formatPrecio } from '../utils/format'

export default function AlojamientoCard({ alojamiento }) {
  const foto = alojamiento.fotos?.[0] || null

  return (
    <Link
      to={`/alojamientos/${alojamiento.id}`}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="h-48 bg-gray-100 overflow-hidden">
        {foto ? (
          <img src={foto} alt={alojamiento.nombre} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight">{alojamiento.nombre}</h3>
          {alojamiento.disponible ? (
            <span className="shrink-0 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Disponible</span>
          ) : (
            <span className="shrink-0 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">No disponible</span>
          )}
        </div>

        {alojamiento.ciudad && (
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {alojamiento.ciudad}
          </p>
        )}

        {alojamiento.amenities?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {alojamiento.amenities.slice(0, 3).map((a) => (
              <span key={a} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{a}</span>
            ))}
            {alojamiento.amenities.length > 3 && (
              <span className="text-xs text-gray-400">+{alojamiento.amenities.length - 3}</span>
            )}
          </div>
        )}

        <p className="mt-3 text-primary-600 font-semibold text-sm">
          {formatPrecio(alojamiento.precio_noche)}
          <span className="text-gray-400 font-normal"> / noche</span>
        </p>
      </div>
    </Link>
  )
}
