import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Calendar, User as UserIcon, Layers, Heart, Globe, Building2, Star } from 'lucide-react'
import api from '../api/axios'
import Loader from '../components/Loader'
import StarRating from '../components/StarRating'
import BookCard from '../components/BookCard'
import { useAuth } from '../context/AuthContext'

const PALETTES = [
  ['#7c3aed', '#ec4899'], ['#0ea5e9', '#7c3aed'], ['#f472b6', '#a855f7'],
  ['#2dd4bf', '#3b82f6'], ['#a855f7', '#38bdf8'], ['#fb923c', '#ec4899'],
]
const paletteFor = (id = 0) => PALETTES[Number(id) % PALETTES.length]
const fallbackCover = (id = 0) => `https://picsum.photos/seed/book-cover-${id}/500/750`

export default function BookDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [book, setBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [myRating, setMyRating] = useState(0)
  const [myComment, setMyComment] = useState('')
  const [isFavorite, setIsFavorite] = useState(false)
  const [favLoading, setFavLoading] = useState(false)
  const [alreadyBorrowed, setAlreadyBorrowed] = useState(false)
  const [alreadyReserved, setAlreadyReserved] = useState(false)
  const scrollerRef = useRef(null)

  const load = async () => {
    setLoading(true)
    const requests = [
      api.get(`/books/${id}/`),
      api.get(`/reviews/?book=${id}`),
      api.get(`/recommendations/similar/${id}/`),
    ]
    if (user) {
      requests.push(api.get('/loans/'), api.get('/loans/reservations/'))
    }
    const [bookRes, reviewsRes, similarRes, loansRes, reservationsRes] = await Promise.all(requests)
    setBook(bookRes.data)
    setIsFavorite(!!bookRes.data.is_favorite)
    setReviews(reviewsRes.data.results || reviewsRes.data)
    setSimilar(similarRes.data)
    if (loansRes) {
      const loans = loansRes.data.results || loansRes.data
      setAlreadyBorrowed(loans.some((l) => l.book === Number(id) && l.status === 'active'))
    }
    if (reservationsRes) {
      const reservations = reservationsRes.data.results || reservationsRes.data
      setAlreadyReserved(reservations.some((r) => r.book === Number(id) && r.status === 'pending'))
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [id]) // eslint-disable-line

  const extractError = (err) => {
    const data = err.response?.data
    if (!data) return 'خطا در برقراری ارتباط با سرور. اتصال خود را بررسی کنید.'
    if (typeof data === 'string') return data
    if (data.detail) return data.detail
    return Object.values(data).flat().join(' / ')
  }

  const handleBorrow = async () => {
    setMsg('')
    try {
      await api.post('/loans/', { book: book.id })
      setMsg('کتاب با موفقیت امانت گرفته شد ✅ برای مشاهده تاریخ بازگرداندن به «امانت‌های من» مراجعه کنید.')
      load()
    } catch (err) {
      setMsg(extractError(err))
    }
  }

  const handleReserve = async () => {
    setMsg('')
    try {
      await api.post('/loans/reservations/', { book: book.id })
      setMsg('کتاب برای شما رزرو شد. به‌محض موجود شدن، اعلان و ایمیل دریافت خواهید کرد.')
      load()
    } catch (err) {
      setMsg(extractError(err))
    }
  }

  const toggleFavorite = async () => {
    if (favLoading) return
    setFavLoading(true)
    const prev = isFavorite
    setIsFavorite(!prev) // optimistic
    try {
      const res = await api.post(`/books/${book.id}/toggle_favorite/`)
      setIsFavorite(res.data.is_favorite)
    } catch (err) {
      setIsFavorite(prev)
      setMsg(extractError(err))
    } finally {
      setFavLoading(false)
    }
  }

  const submitReview = async (e) => {
    e.preventDefault()
    try {
      await api.post('/reviews/', { book: book.id, rating: myRating, comment: myComment })
      setMyRating(0)
      setMyComment('')
      load()
    } catch (err) {
      setMsg('شما قبلا برای این کتاب نظر ثبت کرده‌اید یا خطایی رخ داد')
    }
  }

  const scroll = (dir) => scrollerRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' })

  if (loading || !book) return <Loader />

  const [c1, c2] = paletteFor(book.id)
  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating) === star).length
    const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0
    return { star, count, pct }
  })

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 space-y-14">
      {/* Cinematic header */}
      <div className="grid md:grid-cols-5 gap-10 items-center">
        {/* 3D framed book */}
        <div className="md:col-span-2 flex items-center justify-center">
          <div className="relative w-64 h-80">
            <div
              className="absolute -inset-6 rounded-[2rem] animate-pulseGlow"
              style={{
                background: `conic-gradient(from 0deg, ${c1}, #f472b6, ${c2}, ${c1})`,
                filter: 'blur(30px)',
                opacity: 0.55,
              }}
            />
            <div
              className="absolute -inset-3 rounded-[1.75rem] border-2"
              style={{ borderImage: `linear-gradient(135deg, ${c1}, #f472b6, ${c2}) 1`, boxShadow: `0 0 40px ${c1}66` }}
            />
            <div className="book-3d relative w-full h-full">
              <div className="book-spine" style={{ background: `linear-gradient(90deg, rgba(0,0,0,0.6), ${c2}66)` }} />
              <div
                className="book-cover w-full h-full overflow-hidden flex flex-col items-center justify-between p-6 relative border border-white/10"
                style={{ background: `linear-gradient(155deg, ${c1}, ${c2})` }}
              >
                {book.cover_image ? (
                  <img src={book.cover_image} alt={book.title} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <>
                    <img src={fallbackCover(book.id)} alt={book.title} className="absolute inset-0 w-full h-full object-cover opacity-80" />
                    <div className="absolute inset-0 bg-black/35" />
                    <p className="relative text-white text-xl font-extrabold text-center leading-snug drop-shadow-lg mt-8">
                      {book.title}
                    </p>
                    <p className="relative text-white/85 text-sm text-center">{book.author}</p>
                  </>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-white/10 pointer-events-none" />
                <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/30 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="md:col-span-3 space-y-4">
          <h1 className="text-3xl font-extrabold text-white text-glow-purple">{book.title}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-300">
            <span className="flex items-center gap-1.5"><UserIcon className="w-4 h-4 text-neon-blue" /> {book.author}</span>
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-neon-blue" /> {book.published_year}</span>
            <span className="flex items-center gap-1.5"><Layers className="w-4 h-4 text-neon-blue" /> {book.genre_name || 'بدون ژانر'}</span>
            {book.language && <span className="flex items-center gap-1.5"><Globe className="w-4 h-4 text-neon-blue" /> {book.language}</span>}
            {book.publisher && <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-neon-blue" /> {book.publisher}</span>}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-3xl font-extrabold text-neon-gold">{book.average_rating ? Number(book.average_rating).toFixed(1) : '—'}</span>
            <StarRating value={book.average_rating} readOnly />
            <span className="text-xs text-gray-500">({reviews.length} نظر)</span>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <p className="text-gray-300 leading-7 text-sm">{book.description || 'توضیحی برای این کتاب ثبت نشده است.'}</p>
          </div>

          <p className="text-sm font-medium">
            {book.is_available ? (
              <span className="text-neon-turquoise">{book.available_copies} نسخه موجود از {book.total_copies}</span>
            ) : (
              <span className="text-neon-orange">در حال حاضر همه نسخه‌ها امانت داده شده‌اند</span>
            )}
          </p>

          {user ? (
            <div className="flex flex-wrap gap-3 pt-1">
              {alreadyBorrowed ? (
                <span className="flex items-center px-6 py-2.5 rounded-xl font-bold text-neon-turquoise border border-neon-turquoise/40 bg-neon-turquoise/10">
                  این کتاب هم‌اکنون نزد شماست
                </span>
              ) : book.is_available ? (
                <button onClick={handleBorrow} className="bg-gradient-to-l from-neon-purple to-neon-blue2 text-white px-6 py-2.5 rounded-xl font-bold shadow-glow-purple hover:shadow-glow-blue transition-all">
                  امانت گرفتن
                </button>
              ) : alreadyReserved ? (
                <span className="flex items-center px-6 py-2.5 rounded-xl font-bold text-neon-orange border border-neon-orange/40 bg-neon-orange/10">
                  قبلا این کتاب را رزرو کرده‌اید
                </span>
              ) : (
                <button onClick={handleReserve} className="bg-gradient-to-l from-neon-orange to-neon-pink2 text-white px-6 py-2.5 rounded-xl font-bold shadow-glow-pink transition-all">
                  رزرو کتاب
                </button>
              )}
              <button
                onClick={toggleFavorite}
                disabled={favLoading}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold border transition-all disabled:opacity-60 ${
                  isFavorite
                    ? 'text-neon-pink border-neon-pink/50 bg-neon-pink/10 shadow-glow-pink'
                    : 'text-gray-300 border-white/15 glass-panel hover:text-neon-pink'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-neon-pink' : ''}`} />
                {isFavorite ? 'در علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              </button>
            </div>
          ) : (
            <button onClick={() => navigate('/login')} className="text-neon-blue font-medium underline">
              برای امانت‌گیری ابتدا وارد شوید
            </button>
          )}
          {msg && <p className="text-sm text-gray-300 glass-panel rounded-xl px-4 py-2">{msg}</p>}
        </div>
      </div>

      {/* Rating distribution */}
      <section className="glass-card rounded-2xl p-6">
        <h2 className="font-bold text-white mb-4">توزیع امتیازها</h2>
        <div className="space-y-2 max-w-md">
          {distribution.map(({ star, count, pct }) => (
            <div key={star} className="flex items-center gap-3 text-xs text-gray-300">
              <span className="flex items-center gap-1 w-10 shrink-0"><Star className="w-3 h-3 fill-neon-gold text-neon-gold" /> {star}</span>
              <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-l from-neon-purple to-neon-gold" style={{ width: `${pct}%` }} />
              </div>
              <span className="w-6 text-left shrink-0">{count}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Review form */}
      {user && (
        <section className="glass-card rounded-2xl p-6">
          <h2 className="font-bold text-white mb-4">نظر شما درباره این کتاب چیست؟</h2>
          <form onSubmit={submitReview} className="space-y-4">
            <StarRating value={myRating} onChange={setMyRating} size={26} />
            <textarea
              className="w-full neon-field rounded-xl px-4 py-3 text-sm text-white"
              rows={3}
              placeholder="نظر خود را بنویسید..."
              value={myComment}
              onChange={(e) => setMyComment(e.target.value)}
            />
            <button
              disabled={!myRating}
              className="bg-gradient-to-l from-neon-purple to-neon-purple2 text-white px-6 py-2.5 rounded-xl font-bold shadow-glow-purple disabled:opacity-40 disabled:shadow-none transition-all"
            >
              ثبت نظر
            </button>
          </form>
        </section>
      )}

      {/* User reviews */}
      <section>
        <h2 className="font-bold text-white mb-4">نظرات کاربران ({reviews.length})</h2>
        <div className="glass-card rounded-2xl p-4 max-h-[520px] overflow-y-auto">
          <div className="grid sm:grid-cols-2 gap-4">
            {reviews.length === 0 && <p className="text-gray-400 text-sm">هنوز نظری ثبت نشده است.</p>}
            {reviews.map((r) => (
              <div key={r.id} className="glass-panel rounded-2xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-neon-purple to-neon-blue2 flex items-center justify-center text-white text-xs font-bold">
                    {r.username?.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-200 text-sm">{r.username}</p>
                    <StarRating value={r.rating} readOnly size={12} />
                  </div>
                </div>
                {r.comment && <p className="text-sm text-gray-300 leading-6">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Similar books */}
      {similar.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white">کتاب‌های مشابه این کتاب</h2>
            <div className="flex gap-2">
              <button onClick={() => scroll(1)} className="w-9 h-9 rounded-xl glass-card flex items-center justify-center text-gray-300 hover:text-white">›</button>
              <button onClick={() => scroll(-1)} className="w-9 h-9 rounded-xl glass-card flex items-center justify-center text-gray-300 hover:text-white">‹</button>
            </div>
          </div>
          <div ref={scrollerRef} className="flex gap-5 overflow-x-auto snap-row pb-4">
            {similar.map((b) => (
              <div key={b.id} className="min-w-[170px] max-w-[170px] shrink-0">
                <BookCard book={b} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
