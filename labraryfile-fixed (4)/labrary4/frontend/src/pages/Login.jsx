import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, User as UserIcon, Lock, Eye, EyeOff, ArrowLeft, Mail, X, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'


function BookWorldScene() {
  return (
    <div className="hidden md:flex relative bg-[#08060f] overflow-hidden items-center justify-center">

      {/* background glow */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(
              ellipse 60% 50% at 50% 60%,
              rgba(168,85,247,0.22),
              transparent 70%
            ),
            linear-gradient(180deg, #0a0716, #05040c)
          `,
        }}
      />

      {/* title */}
      <div className="absolute top-[14%] text-center z-20">
        <h2 className="text-4xl font-extrabold text-white text-glow-purple">
          دنیای کتاب
        </h2>

        <p className="text-sm text-gray-400 mt-2">
          جایی که هر صفحه، یک جهان تازه است
        </p>
      </div>

      {/* light rays */}
      <div className="book-light light-1" />
      <div className="book-light light-2" />
      <div className="book-light light-3" />

      {/* book */}
      <div className="book-scene">
        <div className="book">
          {/* back page */}
          <div className="book-page book-back">
            <div className="page-lines">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          {/* flipping page */}
          <div className="book-page book-flipping">
            <div className="page-lines">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          {/* front page */}
          <div className="book-page book-front">
            <div className="page-lines">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          {/* spine */}
          <div className="book-spine" />

          {/* neon energy from the book */}
          <div className="book-energy">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>

      {/* bottom glow */}
      <div className="absolute bottom-[15%] w-72 h-20 rounded-full bg-neon-purple/30 blur-3xl" />
    </div>
  )
}

function ForgotPasswordModal({ onClose }) {
  const [step, setStep] = useState(1) 
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const extractError = (err) => {
    const data = err.response?.data
    if (!data) return 'خطا در برقراری ارتباط با سرور.'
    if (typeof data === 'string') return data
    if (data.detail) return data.detail
    return Object.values(data).flat().join(' / ')
  }

  const handleRequestCode = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/password/reset/request-code/', { email })
      setStep(2)
    } catch (err) {
      setError(extractError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/password/reset/verify/', { email, code, new_password: newPassword })
      setStep(3)
    } catch (err) {
      setError(extractError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="glass-card rounded-2xl p-6 w-full max-w-sm relative">
        <button onClick={onClose} className="absolute left-4 top-4 text-gray-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-bold text-white mb-1">بازیابی رمز عبور</h2>

        {step === 1 && (
          <>
            <p className="text-xs text-gray-400 mb-5">ایمیل حساب کاربری‌تان را وارد کنید تا کد بازیابی برایتان ارسال شود.</p>
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div className="relative">
                <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  required
                  placeholder="ایمیل"
                  className="w-full neon-field rounded-xl pr-10 pl-4 py-2.5 text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-neon-orange">{error}</p>}
              <button
                disabled={loading}
                className="w-full py-2.5 rounded-xl font-bold text-white bg-gradient-to-l from-neon-purple to-neon-purple2 disabled:opacity-60"
              >
                {loading ? 'در حال ارسال...' : 'ارسال کد بازیابی'}
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-xs text-gray-400 mb-5">کد ۶ رقمی به ایمیل شما ارسال شد. آن را همراه رمز جدید وارد کنید.</p>
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="relative">
                <ShieldCheck className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  required
                  maxLength={6}
                  placeholder="کد ۶ رقمی"
                  className="w-full neon-field rounded-xl pr-10 pl-4 py-2.5 text-sm tracking-widest"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <div className="relative">
                <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  required
                  placeholder="رمز عبور جدید"
                  className="w-full neon-field rounded-xl pr-10 pl-4 py-2.5 text-sm"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-neon-orange">{error}</p>}
              <button
                disabled={loading}
                className="w-full py-2.5 rounded-xl font-bold text-white bg-gradient-to-l from-neon-purple to-neon-purple2 disabled:opacity-60"
              >
                {loading ? 'در حال ثبت...' : 'تغییر رمز عبور'}
              </button>
              <button type="button" onClick={() => setStep(1)} className="w-full text-xs text-gray-400 hover:text-white">
                ایمیل را اشتباه وارد کردم
              </button>
            </form>
          </>
        )}

        {step === 3 && (
          <div className="text-center py-4 space-y-3">
            <p className="text-sm text-green-400">رمز عبور با موفقیت تغییر کرد ✅</p>
            <p className="text-xs text-gray-400">اکنون می‌توانید با رمز جدید وارد شوید.</p>
            <button onClick={onClose} className="w-full py-2.5 rounded-xl font-bold text-white bg-gradient-to-l from-neon-purple to-neon-purple2">
              بستن
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showForgot, setShowForgot] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.username, form.password)
      navigate('/')
    } catch (err) {
      setError('نام کاربری یا رمز عبور اشتباه است')
      alert('خطا در اطلاعات\nنام کاربری یا رمز عبور اشتباه است')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10 overflow-hidden bg-[#070512]">
      <div className="relative z-10 w-full max-w-4xl rounded-[2.5rem] grid md:grid-cols-2 overflow-hidden shadow-2xl">
        <BookWorldScene />

        {/* Form */}
        <div className="glass-card p-8 md:p-12 w-full flex flex-col justify-center">
          <div className="flex flex-col items-center text-center mb-2">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 border-2 border-neon-purple/70 animate-pulseGlow"
                 style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.25), rgba(56,189,248,0.1))', boxShadow: '0 0 25px rgba(168,85,247,0.5)' }}>
              <BookOpen className="w-7 h-7 text-neon-blue" />
            </div>
            <h1 className="text-2xl font-extrabold text-white text-glow-purple mb-1.5">
              دوباره به دنیای کتاب‌ها خوش آمدید
            </h1>
            <p className="text-sm text-gray-400 mb-8">دانش، کلید باز کردن درهای بی‌پایان است</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 w-full">
            <div className="relative">
              <UserIcon className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                placeholder="ایمیل یا نام کاربری"
                className="w-full neon-field rounded-xl pr-10 pl-4 py-2.5 text-sm"
                value={form.username}
                onChange={(e) => { setForm({ ...form, username: e.target.value }); setError('') }}
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="رمز عبور"
                className="w-full neon-field rounded-xl pr-10 pl-10 py-2.5 text-sm"
                value={form.password}
                onChange={(e) => { setForm({ ...form, password: e.target.value }); setError('') }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-neon-pink transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-end text-xs">
              <button type="button" onClick={() => setShowForgot(true)} className="text-neon-blue hover:text-neon-pink transition-colors">
                رمز عبور خود را فراموش کرده‌اید؟
              </button>
            </div>

            {error && (
              <div className="text-sm text-neon-orange bg-neon-orange/10 border border-neon-orange/30 rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <button
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-l from-neon-purple to-neon-purple2
                shadow-glow-purple hover:shadow-glow-blue hover:from-neon-blue2 hover:to-neon-purple
                hover:scale-[1.01] transition-all duration-300 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? 'در حال ورود...' : 'ورود'}
              {!loading && <ArrowLeft className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-sm text-gray-400 mt-6 text-center">
            حساب کاربری ندارید؟{' '}
            <Link to="/register" className="text-neon-pink font-medium hover:text-neon-blue transition-colors">ثبت‌نام کنید</Link>
          </p>
        </div>
      </div>

      {showForgot && <ForgotPasswordModal onClose={() => setShowForgot(false)} />}
    </div>
  )
}