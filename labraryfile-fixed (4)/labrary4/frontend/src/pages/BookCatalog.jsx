import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import api from '../api/axios'
import BookCard from '../components/BookCard'
import Loader from '../components/Loader'
import TopSearchBar from '../components/TopSearchBar'

const emptyFilters = { title: '', author: '', genre: '', published_year: '', available_only: false }

export default function BookCatalog() {
  const [searchParams] = useSearchParams()
  const [books, setBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ ...emptyFilters, title: searchParams.get('title') || '' })

  useEffect(() => {
    api.get('/books/genres/').then(({ data }) => setGenres(data.results || data))
  }, [])

  const fetchBooks = async (activeFilters = filters) => {
    setLoading(true)
    const params = {}
    if (activeFilters.title) params.title = activeFilters.title
    if (activeFilters.author) params.author = activeFilters.author
    if (activeFilters.genre) params.genre = activeFilters.genre
    if (activeFilters.published_year) params.published_year = activeFilters.published_year
    if (activeFilters.available_only) params.available_only = true
    try {
      const { data } = await api.get('/books/', { params })
      setBooks(data.results || data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBooks() }, []) // eslint-disable-line

  const toggleGenre = (genreId) => {
    const next = { ...filters, genre: filters.genre === genreId ? '' : genreId }
    setFilters(next)
    fetchBooks(next)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchBooks()
  }

  const handleReset = () => {
    setFilters(emptyFilters)
    fetchBooks(emptyFilters)
  }

  const hasActiveFilters = Object.entries(filters).some(([k, v]) => (k === 'available_only' ? v : !!v))

  return (
    <div className="px-6 md:px-10 py-6">
      <TopSearchBar
        value={filters.title}
        onChange={(v) => setFilters({ ...filters, title: v })}
        onSubmit={handleSearch}
        placeholder="جستجوی کتاب، نویسنده، موضوع..."
      />

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filter panel */}
        <aside className="lg:w-72 shrink-0">
          <div className="glass-card rounded-2xl p-5 space-y-4 sticky top-6">
            <h3 className="text-sm font-bold text-white mb-1">فیلترها</h3>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">دسته‌بندی</label>
              <select
                className="w-full neon-field rounded-xl px-3 py-2 text-sm"
                value={filters.genre}
                onChange={(e) => { const next = { ...filters, genre: e.target.value }; setFilters(next); fetchBooks(next) }}
              >
                <option value="" className="text-gray-900 bg-white">همه دسته‌ها</option>
                {genres.map((g) => <option key={g.id} value={g.id} className="text-gray-900 bg-white">{g.name}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">نام کتاب</label>
              <input
                placeholder="عنوان کتاب"
                className="w-full neon-field rounded-xl px-3 py-2 text-sm"
                value={filters.title}
                onChange={(e) => setFilters({ ...filters, title: e.target.value })}
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">نویسنده</label>
              <input
                placeholder="نام نویسنده"
                className="w-full neon-field rounded-xl px-3 py-2 text-sm"
                value={filters.author}
                onChange={(e) => setFilters({ ...filters, author: e.target.value })}
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 mb-1 block">سال انتشار</label>
              <input
                placeholder="مثلاً 1400"
                type="number"
                className="w-full neon-field rounded-xl px-3 py-2 text-sm"
                value={filters.published_year}
                onChange={(e) => setFilters({ ...filters, published_year: e.target.value })}
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-gray-300">
              <input
                type="checkbox"
                checked={filters.available_only}
                onChange={(e) => setFilters({ ...filters, available_only: e.target.checked })}
                className="accent-neon-purple"
              />
              فقط کتاب‌های موجود
            </label>

            <div className="flex gap-2 pt-1">
              <button onClick={() => fetchBooks()} className="flex-1 bg-gradient-to-l from-neon-purple to-neon-blue2 text-white rounded-xl py-2 text-sm font-bold shadow-glow-purple">
                اعمال فیلتر
              </button>
              {hasActiveFilters && (
                <button type="button" onClick={handleReset} className="w-10 rounded-xl glass-panel flex items-center justify-center text-gray-300 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Books */}
        <div className="flex-1">
          {/* Genre pills */}
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => { setFilters({ ...filters, genre: '' }); fetchBooks({ ...filters, genre: '' }) }}
              className={`pill rounded-full px-4 py-1.5 text-xs font-medium ${!filters.genre ? 'active' : ''}`}
            >
              همه
            </button>
            {genres.map((g) => (
              <button
                key={g.id}
                onClick={() => toggleGenre(g.id)}
                className={`pill rounded-full px-4 py-1.5 text-xs font-medium ${filters.genre === g.id ? 'active' : ''}`}
              >
                {g.name}
              </button>
            ))}
          </div>

          {loading ? <Loader /> : (
            books.length === 0 ? (
              <p className="text-gray-400 text-center py-16">کتابی با این مشخصات یافت نشد.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                {books.map((b) => <BookCard key={b.id} book={b} />)}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}
