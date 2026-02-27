export default function Estrellas({ valor, max = 5, onClick = null, size = 'md' }) {
  const sizes = { sm: 'text-sm', md: 'text-xl', lg: 'text-2xl' }

  return (
    <div className={`flex items-center gap-0.5 ${sizes[size]}`}>
      {[...Array(max)].map((_, i) => {
        const llena = i < Math.round(valor)
        return (
          <button
            key={i}
            type="button"
            onClick={() => onClick && onClick(i + 1)}
            className={`${onClick ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} ${llena ? 'text-yellow-400' : 'text-gray-300'}`}
          >
            ★
          </button>
        )
      })}
    </div>
  )
}
