import { useState } from 'react'
import { KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Profile() {
  const { user, refreshProfile } = useAuth()
  const [form, setForm] = useState({
    username: user?.username || '',
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone_number: user?.phone_number || '',
    email: user?.email || '',
  })
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  // password change flow
  const [pwStep, setPwStep] = useState('idle') // idle -> code_sent -> done
  const [newPassword, setNewPassword] = useState('')
  const [code, setCode] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwLoading, setPwLoading] = useState(false)
  const [pwMessage, setPwMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.patch('/auth/profile/', form)
      await refreshProfile()
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      const data = err.response?.data
      const msg = data ? Object.values(data).flat().join(' ') : 'خطا در ذخیره اطلاعات'
      setError(msg)
    }
  }

  const handleRequestCode = async (e) => {
    e.preventDefault()
    setPwError('')
    setPwMessage('')
    if (!newPassword) {
      setPwError('رمز عبور جدید را وارد کنید.')
      return
    }
    setPwLoading(true)
    try {
      await api.post('/auth/password/change/request-code/', { new_password: newPassword })
      setPwStep('code_sent')
      setPwMessage('کد تایید به ایمیل شما ارسال شد.')
    } catch (err) {
      const data = err.response?.data
      const msg = data ? Object.values(data).flat().join(' ') : 'خطا در ارسال کد تایید'
      setPwError(msg)
    } finally {
      setPwLoading(false)
    }
  }

  const handleVerifyCode = async (e) => {
    e.preventDefault()
    setPwError('')
    setPwLoading(true)
    try {
      await api.post('/auth/password/change/verify/', { code })
      setPwStep('done')
      setPwMessage('رمز عبور با موفقیت تغییر کرد. از دفعه بعد با رمز جدید وارد شوید.')
      setNewPassword('')
      setCode('')
    } catch (err) {
      const data = err.response?.data
      const msg = data ? Object.values(data).flat().join(' ') : 'کد وارد شده صحیح نیست'
      setPwError(msg)
    } finally {
      setPwLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold text-white mb-1">پروفایل کاربری</h1>
      <p className="text-sm text-gray-400 mb-6">نقش: {user.role === 'admin' ? 'مدیر کتابخانه' : 'عضو عادی'}</p>

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl border border-white/5 shadow-none p-6 space-y-3">
        <div>
          <label className="text-xs text-gray-400 mb-1 block">نام کاربری (برای ورود به سایت و نمایش در نظرات استفاده می‌شود)</label>
          <input
            className="w-full neon-field rounded-xl px-3 py-2 text-sm"
            placeholder="نام کاربری"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input className="neon-field rounded-xl px-3 py-2 text-sm" placeholder="نام" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          <input className="neon-field rounded-xl px-3 py-2 text-sm" placeholder="نام خانوادگی" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
        </div>
        <input className="w-full neon-field rounded-xl px-3 py-2 text-sm" placeholder="ایمیل" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="w-full neon-field rounded-xl px-3 py-2 text-sm" placeholder="شماره موبایل" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button className="w-full bg-primary-600 text-white py-2.5 rounded-xl font-medium hover:bg-primary-700">ذخیره تغییرات</button>
        {saved && <p className="text-sm text-green-500 text-center">ذخیره شد ✅</p>}
      </form>

      <div className="glass-card rounded-2xl border border-white/5 shadow-none p-6 mt-6">
        <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-neon-purple" /> تغییر رمز عبور
        </h2>
        <p className="text-xs text-gray-400 mb-4">برای تغییر رمز عبور، ابتدا یک کد تایید به ایمیل شما ارسال می‌شود.</p>

        {pwStep === 'idle' && (
          <form onSubmit={handleRequestCode} className="space-y-3">
            <input
              type="password"
              className="w-full neon-field rounded-xl px-3 py-2 text-sm"
              placeholder="رمز عبور جدید"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {pwError && <p className="text-sm text-red-400">{pwError}</p>}
            <button disabled={pwLoading} className="w-full flex items-center justify-center gap-2 bg-neon-purple/90 text-white py-2.5 rounded-xl font-medium hover:bg-neon-purple disabled:opacity-60">
              <Mail className="w-4 h-4" /> {pwLoading ? 'در حال ارسال...' : 'ارسال کد تایید به ایمیل'}
            </button>
          </form>
        )}

        {pwStep === 'code_sent' && (
          <form onSubmit={handleVerifyCode} className="space-y-3">
            {pwMessage && <p className="text-sm text-green-500">{pwMessage}</p>}
            <input
              className="w-full neon-field rounded-xl px-3 py-2 text-sm tracking-widest text-center"
              placeholder="کد ۶ رقمی"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />
            {pwError && <p className="text-sm text-red-400">{pwError}</p>}
            <button disabled={pwLoading} className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white py-2.5 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-60">
              <ShieldCheck className="w-4 h-4" /> {pwLoading ? 'در حال بررسی...' : 'تایید و تغییر رمز'}
            </button>
            <button type="button" onClick={() => { setPwStep('idle'); setPwError(''); setPwMessage('') }} className="w-full text-xs text-gray-400 hover:text-white">
              ارسال مجدد کد / بازگشت
            </button>
          </form>
        )}

        {pwStep === 'done' && pwMessage && (
          <p className="text-sm text-green-500 mt-2">{pwMessage}</p>
        )}
      </div>
    </div>
  )
}
