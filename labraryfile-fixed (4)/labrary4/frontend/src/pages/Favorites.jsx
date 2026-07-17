import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import api from '../api/axios'
import Loader from '../components/Loader'
import BookCard from '../components/BookCard'

export default function Favorites() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    api.get('/books/favorites/').then((res) => {
      if (!mounted) return
      setFavorites(res.data.results || res.data)
      setLoading(false)
    })
    return () => { mounted = false }
  }, [])

  return (
    <div className="px-6 md:px-10 py-8">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-white mb-6">
        <Heart className="w-6 h-6 text-neon-pink" />
        مورد علاقه‌ها
      </h1>

      {loading ? (
        <Loader />
      ) : favorites.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-gray-400">
          هنوز کتابی به لیست علاقه‌مندی‌های خود اضافه نکرده‌اید.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
          {favorites.map((f) => (
            <BookCard key={f.id} book={f.book_detail} />
          ))}
        </div>
      )}
    </div>
  )
}
