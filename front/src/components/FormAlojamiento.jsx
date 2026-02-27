import { useState } from 'react'

const AMENITIES_SUGERIDOS = [
  'Wi-Fi', 'Estacionamiento', 'Piscina', 'Aire acondicionado',
  'Calefacción', 'Cocina equipada', 'Lavarropas', 'TV',
  'Desayuno incluido', 'Mascotas permitidas',
]

export default function FormAlojamiento({ inicial, onSubmit, cargando, error }) {
  const [form, setForm] = useState(inicial)
  const [amenityInput, setAmenityInput] = useState('')
  const [subiendoFoto, setSubiendoFoto] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const agregarAmenity = (valor) => {
    const limpio = valor.trim()
    if (limpio && !form.amenities.includes(limpio)) {
      setForm({ ...form, amenities: [...form.amenities, limpio] })
    }
    setAmenityInput('')
  }

  const quitarAmenity = (a) => {
    setForm({ ...form, amenities: form.amenities.filter((x) => x !== a) })
  }

  const handleSeleccionarArchivos = (e) => {
    const archivos = Array.from(e.target.files)
    if (!archivos.length) return
    setSubiendoFoto(true)
    const promesas = archivos.map(
      (archivo) =>
        new Promise((resolve) => {
          const reader = new FileReader()
          reader.onload = (ev) => resolve(ev.target.result)
          reader.readAsDataURL(archivo)
        })
    )
    Promise.all(promesas).then((base64s) => {
      const nuevas = base64s.filter((b) => !form.fotos.includes(b))
      setForm((prev) => ({ ...prev, fotos: [...prev.fotos, ...nuevas] }))
      setSubiendoFoto(false)
    })
    // Limpia el input para permitir volver a seleccionar los mismos archivos
    e.target.value = ''
  }

  const quitarFoto = (f) => {
    setForm({ ...form, fotos: form.fotos.filter((x) => x !== f) })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...form,
      precio_noche: parseFloat(form.precio_noche),
      capacidad: parseInt(form.capacidad, 10) || 1,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del alojamiento</label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej: Departamento céntrico en Palermo"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Precio por noche ($)</label>
          <input
            type="number"
            name="precio_noche"
            value={form.precio_noche}
            onChange={handleChange}
            placeholder="Ej: 25000"
            min="1"
            step="0.01"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Capacidad (unidades disponibles)</label>
          <input
            type="number"
            name="capacidad"
            value={form.capacidad}
            onChange={handleChange}
            placeholder="Ej: 1 para casa, 30 para hotel"
            min="1"
            step="1"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <p className="text-xs text-gray-400 mt-1">Indicá cuántas reservas simultáneas puede tener (1 para depto/casa, más si es hotel).</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ciudad</label>
          <input
            type="text"
            name="ciudad"
            value={form.ciudad}
            onChange={handleChange}
            placeholder="Ej: Buenos Aires"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
          <input
            type="text"
            name="direccion"
            value={form.direccion}
            onChange={handleChange}
            placeholder="Ej: Av. Corrientes 1234, Piso 3"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {'disponible' in form && (
          <div className="sm:col-span-2 flex items-center gap-3">
            <input
              type="checkbox"
              id="disponible"
              name="disponible"
              checked={form.disponible}
              onChange={handleChange}
              className="w-4 h-4 accent-primary-600"
            />
            <label htmlFor="disponible" className="text-sm text-gray-700">
              Disponible para reservas
            </label>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Fotos</label>

        {/* Zona de carga */}
        <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-gray-300 rounded-xl py-8 px-4 cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition group">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleSeleccionarArchivos}
            className="hidden"
          />
          {subiendoFoto ? (
            <>
              <svg className="w-8 h-8 text-primary-400 animate-spin mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              <span className="text-sm text-primary-600">Cargando imágenes...</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-gray-300 group-hover:text-primary-400 mb-2 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="text-sm font-medium text-gray-600 group-hover:text-primary-600">Hacé clic para seleccionar imágenes</span>
              <span className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP · Podés elegir varias a la vez</span>
            </>
          )}
        </label>

        {/* Vista previa */}
        {form.fotos.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
            {form.fotos.map((f, i) => (
              <div key={i} className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-square">
                <img src={f} alt={`foto ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => quitarFoto(f)}
                  className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                >
                  ✕
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/30 text-white text-[10px] text-center py-0.5 opacity-0 group-hover:opacity-100 transition">
                  Foto {i + 1}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
        <div className="flex flex-wrap gap-2 mb-3">
          {AMENITIES_SUGERIDOS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => agregarAmenity(a)}
              className={`text-xs px-3 py-1 rounded-full border transition ${
                form.amenities.includes(a)
                  ? 'bg-primary-100 border-primary-400 text-primary-700'
                  : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-400'
              }`}
            >
              {form.amenities.includes(a) ? '✓ ' : '+ '}{a}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={amenityInput}
            onChange={(e) => setAmenityInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarAmenity(amenityInput) } }}
            placeholder="Otro amenity personalizado..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="button"
            onClick={() => agregarAmenity(amenityInput)}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm px-4 rounded-lg transition"
          >
            Agregar
          </button>
        </div>

        {form.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {form.amenities.map((a) => (
              <span key={a} className="flex items-center gap-1 text-xs bg-primary-100 text-primary-700 px-3 py-1 rounded-full">
                {a}
                <button type="button" onClick={() => quitarAmenity(a)} className="hover:text-red-500 ml-1">✕</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={cargando}
        className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-medium py-2.5 rounded-lg transition text-sm"
      >
        {cargando ? 'Guardando...' : 'Guardar alojamiento'}
      </button>
    </form>
  )
}
