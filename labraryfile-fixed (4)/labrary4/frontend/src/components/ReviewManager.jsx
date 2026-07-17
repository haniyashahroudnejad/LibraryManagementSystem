import { useEffect, useState } from 'react'
import { Search, Trash2, Star, BookOpen } from 'lucide-react'
import api from '../api/axios'
import Loader from './Loader'
import { EmptyState } from './AdminUI'

function fmtDate(d) {
  return new Date(d).toLocaleDateString('fa-IR')
}

function Stars({ value }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`w-3.5 h-3.5 ${i <= value ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} />
      ))}
    </div>
  )
}

export default function ReviewManager() {
  const [books, setBooks] = useState([])
  const [loadingBooks, setLoadingBooks] = useState(true)
  const [query, setQuery] = useState('')

  const [selectedBook, setSelectedBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loadingReviews, setLoadingReviews] = useState(false)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    api.get('/books/', { params: { search: query || undefined } })
      .then(({ data }) => setBooks(data.results || data))
      .finally(() => setLoadingBooks(false))
  }, [query])

  const selectBook = async (book) => {
    setSelectedBook(book)
    setError('')
    setLoadingReviews(true)
    try {
      const { data } = await api.get('/reviews/', { params: { book: book.id } })
      setReviews(data.results || data)
    } catch (err) {
      setError('خطا در دریافت نظرات این کتاب')
    } finally {
      setLoadingReviews(false)
    }
  }

  const handleDelete = async (reviewId) => {
    if (!confirm('آیا از حذف این نظر مطمئن هستید؟')) return
    setBusyId(reviewId)
    setError('')
    try {
      await api.delete(`/reviews/${reviewId}/`)
      setReviews((prev) => prev.filter((r) => r.id !== reviewId))
    } catch (err) {
      setError(err.response?.data?.detail || 'خطا در حذف نظر')
    } finally {
      setBusyId(null)
    }
  }

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="glass-card rounded-2xl border border-white/5 p-5 space-y-3 md:col-span-1 h-fit">
        <h2 className="font-bold text-white">انتخاب کتاب</h2>
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی کتاب..."
            className="w-full neon-field rounded-xl pr-9 pl-3 py-2 text-sm"
          />
        </div>

        {loadingBooks ? <Loader /> : (
          <div className="space-y-1.5 max-h-[420px] overflow-y-auto pl-1">
            {books.length === 0 && <EmptyState text="کتابی یافت نشد." />}
            {books.map((b) => (
              <button
                key={b.id}
                onClick={() => selectBook(b)}
                className={`w-full text-right flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors
                  ${selectedBook?.id === b.id
                    ? 'bg-gradient-to-l from-neon-purple/30 via-neon-purple/10 to-transparent text-white'
                    : 'text-gray-300 hover:bg-white/5'}`}
              >
                <div className="w-7 h-9 rounded bg-white/5 overflow-hidden flex items-center justify-center shrink-0">
                  {b.cover_image ? <img src={b.cover_image} alt="" className="w-full h-full object-cover" /> : <BookOpen className="w-3.5 h-3.5 text-gray-500" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium">{b.title}</p>
                  <p className="truncate text-xs text-gray-500">{b.author} · {b.reviews_count ?? 0} نظر</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="md:col-span-2 space-y-4">
        {!selectedBook ? (
          <div className="glass-card rounded-2xl border border-white/5 p-5">
            <EmptyState text="یک کتاب را از لیست کنار انتخاب کنید تا نظرات آن نمایش داده شود." />
          </div>
        ) : (
          <div className="glass-card rounded-2xl border border-white/5 p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="font-bold text-white">{selectedBook.title}</h2>
                <p className="text-xs text-gray-500">{selectedBook.author}</p>
              </div>
              {avgRating && (
                <div className="flex items-center gap-2">
                  <Stars value={Math.round(avgRating)} />
                  <span className="text-sm text-gray-300">{avgRating} از ۵ ({reviews.length} نظر)</span>
                </div>
              )}
            </div>

            {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl p-3">{error}</div>}

            {loadingReviews ? <Loader /> : (
              reviews.length === 0 ? (
                <EmptyState text="هنوز نظری برای این کتاب ثبت نشده است." />
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="border border-white/10 rounded-xl p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-200">{r.username}</span>
                          <Stars value={r.rating} />
                          <span className="text-xs text-gray-500">{fmtDate(r.created_at)}</span>
                        </div>
                        {r.comment ? (
                          <p className="text-sm text-gray-400 leading-6">{r.comment}</p>
                        ) : (
                          <p className="text-xs text-gray-600 italic">بدون متن نظر</p>
                        )}
                      </div>
                      <button
                        disabled={busyId === r.id}
                        onClick={() => handleDelete(r.id)}
                        className="flex items-center gap-1 text-red-500 hover:text-red-400 text-xs shrink-0 disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" /> حذف
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  )
}
