import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ParticleField from '../components/ParticleField'

const FIELD_LABELS = {
  username: 'نام کاربری',
  email: 'ایمیل',
  password: 'رمز عبور',
  phone_number: 'شماره موبایل',
  first_name: 'نام',
  last_name: 'نام خانوادگی',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '', email: '', password: '', first_name: '', last_name: '', phone_number: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const update = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      const data = err.response?.data
      if (data && typeof data === 'object') {
        const messages = Object.entries(data).map(([field, msgs]) => {
          const label = FIELD_LABELS[field] || field
          const text = Array.isArray(msgs) ? msgs.join(' ') : String(msgs)
          return field === 'detail' ? text : `${label}: ${text}`
        })
        setError(messages.join('\n'))
      } else {
        setError('خطا در ثبت‌نام')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10 overflow-hidden">
      <ParticleField count={36} />
      <div className="absolute inset-0 bg-gradient-to-br from-neon-pink2/10 via-transparent to-neon-blue/10" />

      <div className="relative z-10 w-full max-w-4xl grid md:grid-cols-2 gap-10 items-center">
        {/* Half-open magical book scene */}
        <div className="hidden md:flex items-center justify-center order-2 md:order-1">
          <div className="relative animate-float">
            <div className="absolute -inset-14 bg-neon-pink2/25 blur-3xl rounded-full animate-pulseGlow" />
            <svg viewBox="0 0 220 220" className="relative w-72 h-72">
              <defs>
                <linearGradient id="regBook" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
              <path d="M110 150 L35 168 L35 100 Q72 90 110 100 Z" fill="url(#regBook)" opacity="0.85" />
              <path d="M110 150 L110 90 Q110 88 110 100 L185 100 L185 168 Z" fill="url(#regBook)" opacity="0.4" />
              <circle cx="60" cy="55" r="4" fill="#38bdf8" className="animate-floatSlow" />
              <circle cx="150" cy="40" r="5" fill="#2dd4bf" className="animate-floatSlow" />
              <circle cx="110" cy="25" r="3.5" fill="#fbbf24" className="animate-floatSlow" />
            </svg>
          </div>
        </div>

        {/* Glass form card */}
        <div className="glass-card rounded-3xl p-8 md:p-10 w-full order-1 md:order-2">
          <h1 className="text-2xl font-extrabold text-white text-glow-pink mb-2">
            به دنیای کتاب‌ها بپیوندید
          </h1>
          <p className="text-sm text-gray-400 mb-7">عضو جامعه دیجیتال کتاب‌خوان‌ها شوید</p>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="نام" className="neon-field rounded-xl px-3 py-2.5 text-sm" value={form.first_name} onChange={update('first_name')} />
              <input placeholder="نام خانوادگی" className="neon-field rounded-xl px-3 py-2.5 text-sm" value={form.last_name} onChange={update('last_name')} />
            </div>
            <input placeholder="نام کاربری" className="w-full neon-field rounded-xl px-3 py-2.5 text-sm" value={form.username} onChange={update('username')} required />
            <div>
              <input placeholder="ایمیل" type="email" className="w-full neon-field rounded-xl px-3 py-2.5 text-sm" value={form.email} onChange={update('email')} required />
              <p className="text-xs text-gray-500 mt-1.5">برای دریافت یادآوری تاریخ بازگرداندن کتاب از طریق ایمیل الزامی است.</p>
            </div>
            <input placeholder="شماره موبایل" className="w-full neon-field rounded-xl px-3 py-2.5 text-sm" value={form.phone_number} onChange={update('phone_number')} />
            <div className="relative">
              <input
                placeholder="رمز عبور"
                type={showPassword ? 'text' : 'password'}
                className="w-full neon-field rounded-xl px-3 py-2.5 pl-10 text-sm"
                value={form.password}
                onChange={update('password')}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-neon-pink transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <div className="text-sm text-neon-orange bg-neon-orange/10 border border-neon-orange/30 rounded-xl px-4 py-3 space-y-1">
                {error.split('\n').map((line, i) => <p key={i}>{line}</p>)}
              </div>
            )}

            <button
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-l from-neon-pink2 to-neon-purple
                shadow-glow-pink hover:shadow-glow-purple hover:scale-[1.01] transition-all duration-300 disabled:opacity-60"
            >
              {loading ? 'در حال ثبت‌نام...' : 'ساخت حساب کاربری'}
            </button>
          </form>

          <p className="text-sm text-gray-400 mt-6 text-center">
            قبلاً حساب دارید؟{' '}
            <Link to="/login" className="text-neon-blue font-medium hover:text-neon-pink transition-colors">وارد شوید</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
