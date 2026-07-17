import { useEffect, useMemo, useState } from 'react'
import { Sparkles, TrendingUp, Star, Clock3, BookMarked, Info, Filter } from 'lucide-react'
import api from '../api/axios'
import BookCard from '../components/BookCard'
import Loader from '../components/Loader'

const MODES = [
  { key: 'mixed', label: 'ترکیبی (پیشنهاد پیش‌فرض)' },
  { key: 'genre_read', label: 'بر اساس ژانر کتاب‌های خوانده‌شده' },
  { key: 'author_read', label: 'بر اساس نویسنده‌ی کتاب‌های خوانده‌شده' },
  { key: 'genre_rated', label: 'بر اساس ژانر کتاب‌های امتیازداده‌شده' },
]

export default function Recommendations() {
  const [books, setBooks] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [booksLoading, setBooksLoading] = useState(false)
  const [mode, setMode] = useState('mixed')
  const [genreFilter, setGenreFilter] = useState('')
  const [authorFilter, setAuthorFilter] = useState('')

  useEffect(() => {
    api.get('/recommendations/profile/').then(({ data }) => setProfile(data)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    setBooksLoading(true)
    api.get(`/recommendations/for-you/?mode=${mode}`)
      .then(({ data }) => setBooks(data))
      .finally(() => setBooksLoading(false))
  }, [mode])

  const genres = useMemo(
    () => [...new Set(books.map((b) => b.genre_name).filter(Boolean))],
    [books]
  )
  const authors = useMemo(
    () => [...new Set(books.map((b) => b.author).filter(Boolean))],
    [books]
  )

  const filteredBooks = books.filter(
    (b) => (!genreFilter || b.genre_name === genreFilter) && (!authorFilter || b.author === authorFilter)
  )

  if (loading) return <Loader />

  const isNewUser = profile?.is_new_user
  const hasNoHistory = books.length === 0 && isNewUser

  return (
    <div className="px-6 md:px-10 py-8 space-y-10">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-white">
        <Sparkles className="w-6 h-6 text-neon-pink" />
        پیشنهادات هوشمند برای شما
      </h1>

      {hasNoHistory && (
        <div className="glass-card rounded-2xl p-6 flex items-start gap-4 border border-neon-blue/20">
          <Info className="w-6 h-6 text-neon-blue shrink-0 mt-0.5" />
          <div className="text-sm text-gray-300 leading-7">
            <p className="font-bold text-white mb-1">این صفحه هنوز برای شما شخصی‌سازی نشده!</p>
            به‌محض اینکه اولین کتابتان را کامل بخوانید (امانت بگیرید و بازگردانید) یا به کتابی امتیاز بدهید، الگوریتم
            پیشنهاددهنده بر اساس ژانرها و نویسنده‌های موردعلاقه‌ی شما اینجا کتاب پیشنهاد می‌کند. فعلاً می‌توانید از بخش
            «کتابخانه» کتاب موردنظرتان را پیدا کنید.
          </div>
        </div>
      )}

      {!isNewUser && books.length === 0 && !booksLoading && (
        <div className="glass-card rounded-2xl p-6 flex items-start gap-4 border border-neon-blue/20">
          <Info className="w-6 h-6 text-neon-blue shrink-0 mt-0.5" />
          <div className="text-sm text-gray-300 leading-7">
            هنوز کتابی را کامل نخوانده‌اید (امانت گرفته و بازگردانده باشید) یا امتیازی که بشود بر اساسش پیشنهاد داد
            ثبت نکرده‌اید. کتابی که هم‌اکنون نزد شماست، تا زمانی که بازگردانده نشود، «خوانده‌شده» حساب نمی‌شود.
          </div>
        </div>
      )}

      {!isNewUser && profile && (
        <section className="grid md:grid-cols-3 gap-5">
          {/* Character card */}
          <div className="glass-card rounded-2xl p-6 flex flex-col items-center text-center relative overflow-hidden">
            <div
              className="absolute -inset-10 blur-3xl opacity-40"
              style={{ background: `radial-gradient(circle, ${profile.character.colors[0]}, ${profile.character.colors[1]})` }}
            />
            <div
              className="relative w-20 h-20 rounded-full flex items-center justify-center text-4xl mb-3 border-2 animate-pulseGlow"
              style={{ borderColor: profile.character.colors[0], boxShadow: `0 0 30px ${profile.character.colors[0]}88` }}
            >
              {profile.character.emoji}
            </div>
            <p className="relative font-extrabold text-white text-lg">{profile.character.name}</p>
            <p className="relative text-xs text-gray-300 mt-2 leading-6">{profile.character.description}</p>
          </div>

          {/* Performance analysis */}
          <div className="md:col-span-2 glass-card rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-bold text-white mb-4">
              <TrendingUp className="w-5 h-5 text-neon-turquoise" />
              تحلیل عملکرد کتاب‌خوانی شما
            </h2>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div className="glass-panel rounded-xl p-4 flex flex-col items-center gap-1">
                <BookMarked className="w-5 h-5 text-neon-purple" />
                <span className="text-2xl font-extrabold text-white">{profile.total_loans}</span>
                <span className="text-xs text-gray-400">کتاب امانت‌گرفته</span>
              </div>
              <div className="glass-panel rounded-xl p-4 flex flex-col items-center gap-1">
                <Star className="w-5 h-5 text-neon-gold" />
                <span className="text-2xl font-extrabold text-white">{profile.avg_rating_given ?? '—'}</span>
                <span className="text-xs text-gray-400">میانگین امتیازی که داده‌اید</span>
              </div>
              <div className="glass-panel rounded-xl p-4 flex flex-col items-center gap-1">
                <Clock3 className="w-5 h-5 text-neon-blue" />
                <span className="text-lg font-extrabold text-white text-center">{profile.favorite_genre || 'نامشخص'}</span>
                <span className="text-xs text-gray-400">ژانر مورد علاقه شما</span>
              </div>
            </div>
            <p className="text-sm text-gray-300 mt-4 glass-panel rounded-xl px-4 py-3">{profile.reading_speed_label}</p>
          </div>
        </section>
      )}

      {!isNewUser && (
        <section>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-white">پیشنهاد شده مخصوص شما</h2>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="neon-field rounded-xl px-3 py-1.5 text-xs bg-transparent"
              >
                {MODES.map((m) => <option key={m.key} value={m.key} className="text-gray-900 bg-white">{m.label}</option>)}
              </select>
            </div>
            {books.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={genreFilter}
                  onChange={(e) => setGenreFilter(e.target.value)}
                  className="neon-field rounded-xl px-3 py-1.5 text-xs bg-transparent"
                >
                  <option value="" className="text-gray-900 bg-white">همه ژانرها</option>
                  {genres.map((g) => <option key={g} value={g} className="text-gray-900 bg-white">{g}</option>)}
                </select>
                <select
                  value={authorFilter}
                  onChange={(e) => setAuthorFilter(e.target.value)}
                  className="neon-field rounded-xl px-3 py-1.5 text-xs bg-transparent"
                >
                 <option value="" className="text-gray-900 bg-white">همه نویسنده‌ها</option>
                {authors.map((a) => <option key={a} value={a} className="text-gray-900 bg-white">{a}</option>)}
                </select>
              </div>
            )}
          </div>

          {booksLoading ? (
            <Loader />
          ) : filteredBooks.length === 0 ? (
            books.length > 0 && <p className="text-gray-400 text-center py-16">با این فیلتر، کتابی پیدا نشد.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-x-4 gap-y-8">
              {filteredBooks.map((b) => <BookCard key={b.id} book={b} />)}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
