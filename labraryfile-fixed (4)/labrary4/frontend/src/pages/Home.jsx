import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import api from '../api/axios'
import BookCard from '../components/BookCard'
import ParticleField from '../components/ParticleField'
import TopSearchBar from '../components/TopSearchBar'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [popular, setPopular] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const scrollerRef = useRef(null)

  useEffect(() => {
    api.get('/books/popular/')
      .then(({ data }) => setPopular(data.results || data))
      .finally(() => setLoading(false))
  }, [])

  const scroll = (dir) => scrollerRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' })

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(query ? `/library?title=${encodeURIComponent(query)}` : '/library')
  }

  return (
    <div className="px-6 md:px-10 py-6 space-y-14">
      <TopSearchBar value={query} onChange={setQuery} onSubmit={handleSearch} />

      {user && (
        <div className="text-center">
          <h2 className="text-xl md:text-2xl font-extrabold text-white">
            سلام {user.first_name || user.username} عزیز
          </h2>
          <p className="text-sm md:text-base text-gray-300 mt-1">به دنیای کتاب خوش اومدین</p>
        </div>
      )}

      {/* HERO */}
      <section className="relative min-h-[500px] rounded-3xl overflow-hidden flex items-center justify-center -mt-4">
        <ParticleField count={44} />
        <div className="absolute inset-0 bg-gradient-to-b from-neon-purple/10 via-transparent to-neon-blue/10" />

        <div className="relative z-10 flex flex-col items-center text-center max-w-2xl px-4">
          <div className="relative mb-8 animate-float">
            <svg viewBox="0 0 320 320" className="relative w-72 h-72 md:w-[26rem] md:h-[26rem]" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <filter id="glowBlur" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="9" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="softBlur" x="-80%" y="-80%" width="260%" height="260%">
                  <feGaussianBlur stdDeviation="16" />
                </filter>
                <radialGradient id="crownGrad" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#f0abfc" />
                  <stop offset="55%" stopColor="#c084fc" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </radialGradient>
              </defs>

              {/* ambient glow behind everything */}
              <ellipse cx="160" cy="120" rx="120" ry="100" fill="#a855f7" opacity="0.25" filter="url(#softBlur)" />
              <ellipse cx="160" cy="245" rx="130" ry="35" fill="#38bdf8" opacity="0.22" filter="url(#softBlur)" />

              {/* tree crown: layered soft blobs for a full bushy silhouette */}
              <g filter="url(#glowBlur)" opacity="0.95">
                <circle cx="160" cy="105" r="62" fill="url(#crownGrad)" />
                <circle cx="112" cy="130" r="42" fill="url(#crownGrad)" />
                <circle cx="208" cy="130" r="42" fill="url(#crownGrad)" />
                <circle cx="160" cy="60" r="38" fill="url(#crownGrad)" />
                <circle cx="130" cy="80" r="30" fill="#f0abfc" opacity="0.85" />
                <circle cx="190" cy="80" r="30" fill="#f0abfc" opacity="0.85" />
              </g>
              {/* crisp canopy outline for definition */}
              <path
                d="M100 140 Q90 90 140 65 Q150 40 175 45 Q210 45 215 80 Q235 95 220 130 Q225 155 195 160
                   Q170 180 150 160 Q115 165 100 140 Z"
                fill="none" stroke="#f5d0fe" strokeWidth="1.5" opacity="0.8"
              />

              {/* sparkling leaf lights */}
              {[[130,75],[190,72],[110,110],[210,108],[160,55],[145,100],[175,100],[160,130]].map(([cx,cy],i)=>(
                <circle key={i} cx={cx} cy={cy} r={i%3===0?3.4:2.2} fill={i%2? '#fbcfe8':'#f5d0fe'} filter="url(#glowBlur)" className="animate-pulseGlow" />
              ))}

              {/* trunk */}
              <path d="M160 148 C158 175 163 190 160 218" stroke="#d8b4fe" strokeWidth="6" fill="none" strokeLinecap="round" filter="url(#glowBlur)" />
              <path d="M160 148 C158 175 163 190 160 218" stroke="#fdf4ff" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.9" />

              {/* open book made of glowing outline strokes */}
              <g filter="url(#glowBlur)">
                <path d="M160 220 L45 246 Q42 247 42 244 L42 190 Q100 168 160 190 Z" fill="none" stroke="#60a5fa" strokeWidth="2.5" />
                <path d="M160 220 L275 246 Q278 247 278 244 L278 190 Q220 168 160 190 Z" fill="none" stroke="#60a5fa" strokeWidth="2.5" />
                <path d="M52 198 Q100 180 160 198" fill="none" stroke="#93c5fd" strokeWidth="1.2" opacity="0.85" />
                <path d="M52 212 Q100 194 160 212" fill="none" stroke="#93c5fd" strokeWidth="1.2" opacity="0.7" />
                <path d="M268 198 Q220 180 160 198" fill="none" stroke="#93c5fd" strokeWidth="1.2" opacity="0.85" />
                <path d="M268 212 Q220 194 160 212" fill="none" stroke="#93c5fd" strokeWidth="1.2" opacity="0.7" />
              </g>
            </svg>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-white text-glow-purple mb-4">
            به دنیای کتاب خوش آمدید
          </h1>
          <p className="text-gray-300 mb-8 max-w-md mx-auto">
            هزاران کتاب، یک تجربه‌ی دیجیتال و آینده‌نگر برای کاوش، امانت گرفتن و لذت بردن از خواندن.
          </p>
          <button
            onClick={() => navigate('/library')}
            className="px-9 py-3.5 rounded-2xl font-bold text-white bg-gradient-to-l from-neon-purple to-neon-purple2
              border border-white/10 shadow-glow-purple hover:from-neon-blue2 hover:to-neon-purple hover:shadow-glow-blue
              hover:scale-[1.03] transition-all duration-300"
          >
            جستجو در کتاب‌ها
          </button>
        </div>
      </section>

      {/* POPULAR BOOKS */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">کتاب‌های محبوب</h2>
          <div className="flex gap-2">
            <button onClick={() => scroll(1)} className="w-9 h-9 rounded-xl glass-card flex items-center justify-center text-gray-300 hover:text-white">
              <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => scroll(-1)} className="w-9 h-9 rounded-xl glass-card flex items-center justify-center text-gray-300 hover:text-white">
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading ? <Loader /> : popular.length === 0 ? (
          <p className="text-gray-400 text-sm">هنوز کتابی امتیاز کافی برای نمایش در این بخش نگرفته است.</p>
        ) : (
          <div ref={scrollerRef} className="flex gap-5 overflow-x-auto snap-row pb-4 -mx-1 px-1">
            {popular.map((book) => (
              <div key={book.id} className="min-w-[190px] max-w-[190px] shrink-0">
                <BookCard book={book} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
