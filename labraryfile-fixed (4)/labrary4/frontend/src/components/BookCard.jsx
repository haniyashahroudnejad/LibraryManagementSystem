import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'

const PALETTES = [
  ['#7c3aed', '#ec4899'],
  ['#0ea5e9', '#7c3aed'],
  ['#f472b6', '#a855f7'],
  ['#2dd4bf', '#3b82f6'],
  ['#a855f7', '#38bdf8'],
  ['#fb923c', '#ec4899'],
]

function paletteFor(id = 0) {
  return PALETTES[Number(id) % PALETTES.length]
}

function fallbackCover(id = 0) {
  return `https://picsum.photos/seed/book-cover-${id}/400/600`
}

export default function BookCard({ book }) {
  const [c1, c2] = paletteFor(book.id)

  return (
    <Link to={`/books/${book.id}`} className="group flex flex-col gap-3">
      <div className="relative h-56 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-24 h-40 rounded-xl blur-2xl" style={{ background: c1 }} />
        </div>

        <div
          className="book-3d relative w-32 h-48 transition-transform duration-300 ease-out
            group-hover:-translate-y-2 group-hover:rotate-[-4deg]"
          style={{ filter: 'drop-shadow(0 18px 20px rgba(0,0,0,0.55))' }}
        >
          <div className="book-spine" style={{ background: `linear-gradient(90deg, rgba(0,0,0,0.6), ${c2}55)` }} />
          <div
            className="book-cover w-full h-full overflow-hidden flex flex-col items-center justify-between p-3 relative border border-white/10"
            style={{ background: `linear-gradient(155deg, ${c1}, ${c2})` }}
          >
            <img src={book.cover_image || fallbackCover(book.id)} alt={book.title} className="absolute inset-0 w-full h-full object-cover" />
            {!book.cover_image && (
              <>
                <p className="text-white text-xs font-bold text-center leading-tight drop-shadow-md line-clamp-3 mt-4">
                  {book.title}
                </p>
                <p className="text-white/70 text-[10px] text-center">{book.author}</p>
              </>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/10 pointer-events-none" />
            <div className="absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/25 to-transparent pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="text-center px-1">
        <h3 className="font-bold text-white text-sm line-clamp-1 group-hover:text-neon-pink transition-colors">
          {book.title}
        </h3>
        <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{book.author}</p>

        <div className="flex items-center justify-center gap-2 mt-2">
          <span className="flex items-center gap-1 text-xs text-neon-gold font-medium">
            <Star className="w-3 h-3 fill-neon-gold" />
            {book.average_rating ? Number(book.average_rating).toFixed(1) : '—'}
          </span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${
              book.is_available
                ? 'text-neon-turquoise border-neon-turquoise/40 bg-neon-turquoise/10'
                : 'text-neon-orange border-neon-orange/40 bg-neon-orange/10'
            }`}
          >
            {book.is_available ? `${book.available_copies ?? ''} موجود` : 'ناموجود'}
          </span>
        </div>
      </div>
    </Link>
  )
}
