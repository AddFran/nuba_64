import { Star } from 'lucide-react'

export default function StarRating({ value = 0, count = 0 }) {
  const rounded = Math.round(Number(value) || 0)
  const label = value > 0 ? `${Number(value).toFixed(1)} de 5` : 'Sin valoraciones'
  return (
    <div className="flex items-center gap-1" aria-label={label}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} size={14} className={index < rounded ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
      ))}
      <span className="ml-1 text-sm text-slate-600">
        {value > 0 ? Number(value).toFixed(1) : 'Nuevo'}
        {count > 0 ? ` (${count})` : ''}
      </span>
    </div>
  )
}
