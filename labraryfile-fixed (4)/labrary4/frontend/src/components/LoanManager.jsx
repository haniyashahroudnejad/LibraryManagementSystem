import { useEffect, useState } from 'react'
import { CheckCircle2, Wallet } from 'lucide-react'
import api from '../api/axios'
import Loader from './Loader'

const fmtDate = (d) => new Date(d).toLocaleDateString('fa-IR')
const fmtMoney = (n) => `${Number(n || 0).toLocaleString('fa-IR')} تومان`

const MINUTES_IN_DAY = 24 * 60

function remainingTimeBadge(loan) {
  if (loan.status === 'returned') return null
  const totalMinutes = typeof loan.remaining_minutes === 'number'
    ? loan.remaining_minutes
    : Math.round((new Date(loan.due_date).getTime() - Date.now()) / 60000)

  if (totalMinutes < 0) {
    const minutesLate = Math.abs(totalMinutes)
    if (minutesLate >= MINUTES_IN_DAY) {
      return <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-red-50 text-red-700">{Math.floor(minutesLate / MINUTES_IN_DAY)} روز تاخیر</span>
    }
    return <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-red-50 text-red-700">{minutesLate} دقیقه تاخیر</span>
  }
  if (totalMinutes === 0) {
    return <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">سررسید همین الان</span>
  }
  if (totalMinutes < MINUTES_IN_DAY) {
    return <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">{totalMinutes} دقیقه باقی‌مانده</span>
  }
  return <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-700">{Math.ceil(totalMinutes / MINUTES_IN_DAY)} روز باقی‌مانده</span>
}

export default function LoanManager({ onChange }) {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [onlyActive, setOnlyActive] = useState(true)

  const load = async () => {
    setLoading(true)
    const { data } = await api.get('/loans/')
    setLoans(data.results || data)
    setLoading(false)
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 60000)
    return () => clearInterval(interval)
  }, [])

  const handleReturn = async (loan) => {
    setError('')
    setBusyId(loan.id)
    try {
      await api.post(`/loans/${loan.id}/return_book/`)
      await load()
      onChange && onChange()
    } catch (err) {
      setError(err.response?.data?.detail || 'خطا در ثبت تحویل کتاب')
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <Loader />

  const visibleLoans = onlyActive ? loans.filter((l) => l.status !== 'returned') : loans

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-bold text-gray-800">مدیریت امانت‌ها</h2>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={onlyActive} onChange={(e) => setOnlyActive(e.target.checked)} />
          فقط امانت‌های فعال
        </label>
      </div>

      {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl p-3">{error}</div>}

      {visibleLoans.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">امانتی برای نمایش وجود ندارد.</p>
      ) : (
        <div className="space-y-3">
          {visibleLoans.map((loan) => {
            const effectiveFine = loan.effective_fine_amount ?? loan.fine_amount
            return (
              <div key={loan.id} className="border border-gray-100 rounded-xl p-4 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-gray-800">{loan.book_detail?.title}</p>
                    <p className="text-xs text-gray-500">
                      کاربر: {loan.username} | امانت: {fmtDate(loan.borrow_date)} | سررسید: {fmtDate(loan.due_date)}
                      {loan.return_date && ` | تحویل: ${fmtDate(loan.return_date)}`}
                    </p>
                  </div>
                  {loan.status === 'returned' ? (
                    <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                      <CheckCircle2 className="w-4 h-4" /> بازگردانده‌شده
                    </span>
                  ) : (
                    <div className="flex items-center gap-2">
                      {remainingTimeBadge(loan)}
                      <button
                        disabled={busyId === loan.id}
                        onClick={() => handleReturn(loan)}
                        className="flex items-center gap-1 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" /> تحویل گرفتن کتاب
                      </button>
                    </div>
                  )}
                </div>

                {effectiveFine > 0 && (
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700">
                      مبلغ جریمه: {fmtMoney(effectiveFine)}
                    </span>
                    {loan.fine_paid ? (
                      <span className="text-xs text-gray-400">(پرداخت‌شده)</span>
                    ) : (
                      loan.status !== 'returned' && (
                        <span className="text-xs text-gray-400">(تا زمان پرداخت، روزانه به‌روزرسانی می‌شود)</span>
                      )
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
