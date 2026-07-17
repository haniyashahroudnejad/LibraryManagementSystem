import { Star } from 'lucide-react'

export default function StarRating({ value = 0, onChange, readOnly = false, size = 18 }) {
  const stars = [1, 2, 3, 4, 5]
  return (
    <div className="flex items-center gap-0.5">
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          disabled={readOnly}
          onClick={() => onChange && onChange(s)}
          className={readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110 transition-transform'}
        >
          <Star
            size={size}
            fill={s <= Math.round(value) ? '#fbbf24' : 'none'}
            stroke={s <= Math.round(value) ? '#fbbf24' : '#4b5065'}
            style={s <= Math.round(value) ? { filter: 'drop-shadow(0 0 4px rgba(251,191,36,0.7))' } : undefined}
          />
        </button>
      ))}
    </div>
  )
}
