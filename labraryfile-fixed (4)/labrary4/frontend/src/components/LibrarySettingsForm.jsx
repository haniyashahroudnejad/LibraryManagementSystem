import { useEffect, useState } from 'react'
import { Save, Info, Clock, Wallet, BookCopy, Bookmark } from 'lucide-react'
import api from '../api/axios'
import Loader from './Loader'

const MINUTES_IN_DAY = 24 * 60

function Field({ icon: Icon, label, hint, value, onChange, min = 0, unitToggle }) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-200">
        <Icon className="w-4 h-4 text-neon-blue" /> {label}
      </label>

      <input
        type="number"
        min={min}
        className="w-full neon-field rounded-xl px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

      {unitToggle}

      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  )
}

export default function LibrarySettingsForm() {
  const [form, setForm] = useState(null)
  const [loanUnit, setLoanUnit] = useState('days') // 'days' | 'minutes'
  const [loanDuration, setLoanDuration] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    api.get('/dashboard/library-settings/')
      .then(({ data }) => {
        setForm(data)
        setLoanDuration(String(data.default_loan_minutes))
        setLoanUnit('minutes')
      })
      .finally(() => setLoading(false))
  }, [])

  const update = (key) => (value) => setForm({ ...form, [key]: value })

  const handleUnitChange = (unit) => {
    const current = Number(loanDuration) || 0
    if (unit === 'days' && loanUnit === 'minutes') {
      setLoanDuration(String(Math.max(1, Math.round(current / MINUTES_IN_DAY))))
    } else if (unit === 'minutes' && loanUnit === 'days') {
      setLoanDuration(String(current * MINUTES_IN_DAY))
    }
    setLoanUnit(unit)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus(null)
    setSaving(true)
    try {
      const minutes = loanUnit === 'days'
        ? Number(loanDuration) * MINUTES_IN_DAY
        : Number(loanDuration)
      const { data } = await api.patch('/dashboard/library-settings/', {
        default_loan_minutes: minutes,
        fine_per_day: Number(form.fine_per_day),
        max_active_loans_per_user: Number(form.max_active_loans_per_user),
        max_reservations_per_user: Number(form.max_reservations_per_user),
      })
      setForm(data)
      setLoanDuration(String(data.default_loan_minutes))
      setLoanUnit('minutes')
      setStatus({ type: 'success', text: 'تنظیمات با موفقیت ذخیره شد.' })
    } catch (err) {
      const data = err.response?.data
      const text = data ? Object.values(data).flat().join(' / ') : 'خطا در ذخیره تنظیمات.'
      setStatus({ type: 'error', text })
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) return <Loader />

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-2xl border border-white/5 p-5 space-y-5 max-w-xl">
      <div className="flex items-start gap-2 bg-amber-400/10 border border-amber-400/20 rounded-xl p-3">
        <Info className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-200 leading-6">
          قوانین جدید فقط روی امانت‌ها و رزروهای جدید اعمال می‌شوند.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field
          icon={Clock}
          label="مدت زمان استاندارد امانت"
          hint="مهلت پیش‌فرض بازگرداندن کتاب برای امانت‌های جدید."
          value={loanDuration}
          onChange={setLoanDuration}
          min={1}
          unitToggle={
            <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1 w-fit">
              <button
                type="button"
                onClick={() => handleUnitChange('days')}
                className={`text-xs font-medium px-3 py-1 rounded-md transition-colors ${
                  loanUnit === 'days' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                روز
              </button>
              <button
                type="button"
                onClick={() => handleUnitChange('minutes')}
                className={`text-xs font-medium px-3 py-1 rounded-md transition-colors ${
                  loanUnit === 'minutes' ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                دقیقه
              </button>
            </div>
          }
        />
        <Field
          icon={Wallet}
          label="جریمه روزانه تاخیر (تومان)"
          hint="فقط برای امانت‌هایی که از این پس ثبت می‌شوند اعمال می‌شود"
          value={form.fine_per_day}
          onChange={update('fine_per_day')}
        />
        <Field
          icon={BookCopy}
          label="حداکثر تعداد کتاب قابل امانت هم‌زمان"
          hint="هر کاربر عادی حداکثر تا این تعداد می‌تواند هم‌زمان کتاب امانت داشته باشد"
          value={form.max_active_loans_per_user}
          onChange={update('max_active_loans_per_user')}
          min={1}
        />
        <Field
          icon={Bookmark}
          label="حداکثر تعداد رزرو هم‌زمان"
          hint="محدودیت تعداد رزروهای در انتظار برای هر کاربر"
          value={form.max_reservations_per_user}
          onChange={update('max_reservations_per_user')}
        />
      </div>

      {status && (
        <p className={`text-sm ${status.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>{status.text}</p>
      )}

      <button disabled={saving} className="flex items-center gap-1.5 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-60">
        <Save className="w-4 h-4" /> {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
      </button>
    </form>
  )
}
