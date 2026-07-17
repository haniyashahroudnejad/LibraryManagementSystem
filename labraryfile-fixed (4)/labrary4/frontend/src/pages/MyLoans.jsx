import { useEffect, useMemo, useState } from 'react'
import { Clock, CheckCircle, AlertTriangle, CreditCard, X, ShieldCheck, BookOpenCheck } from 'lucide-react'
import api from '../api/axios'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

function fmt(date) {
  return new Date(date).toLocaleDateString('fa-IR')
}

const MINUTES_IN_DAY = 24 * 60

function remainingTimeText(loan) {
  const totalMinutes = typeof loan.remaining_minutes === 'number'
    ? loan.remaining_minutes
    : Math.round((new Date(loan.due_date).getTime() - Date.now()) / 60000)

  if (totalMinutes < 0) {
    const minutesLate = Math.abs(totalMinutes)
    return minutesLate >= MINUTES_IN_DAY
      ? `${Math.floor(minutesLate / MINUTES_IN_DAY)} روز تاخیر`
      : `${minutesLate} دقیقه تاخیر`
  }
  if (totalMinutes < MINUTES_IN_DAY) {
    return `${totalMinutes} دقیقه تا سررسید مانده`
  }
  return `${Math.ceil(totalMinutes / MINUTES_IN_DAY)} روز تا سررسید مانده`
}

function randomCaptcha() {
  const a = Math.floor(Math.random() * 8) + 1
  const b = Math.floor(Math.random() * 8) + 1
  return { a, b, answer: a + b }
}

function PaymentGatewayModal({ loan, onClose, onSuccess }) {
  const [step, setStep] = useState('form') // form | processing | success | error
  const [card, setCard] = useState('')
  const [captchaInput, setCaptchaInput] = useState('')
  const [captcha, setCaptcha] = useState(randomCaptcha)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)

  const handlePay = async (e) => {
    e.preventDefault()
    setError('')
    const cleanCard = card.replace(/\s/g, '')
    if (cleanCard.length !== 16 || !/^\d{16}$/.test(cleanCard)) {
      setError('شماره کارت باید دقیقا ۱۶ رقم باشد.')
      return
    }
    if (Number(captchaInput) !== captcha.answer) {
      setError('کد امنیتی وارد شده صحیح نیست.')
      setCaptcha(randomCaptcha())
      setCaptchaInput('')
      return
    }
    setStep('processing')
    try {
      const { data: payment } = await api.post('/payments/initiate/', { loan: loan.id, card_number: cleanCard })
      // شبیه‌سازی زمان پردازش درگاه بانکی
      await new Promise((r) => setTimeout(r, 1200))
      const { data: confirmed } = await api.post('/payments/confirm/', { transaction_id: payment.transaction_id })
      setReceipt(confirmed)
      setStep('success')
    } catch (err) {
      setError(err.response?.data?.detail || 'پرداخت با خطا مواجه شد. دوباره تلاش کنید.')
      setStep('error')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="glass-card rounded-2xl shadow-lg w-full max-w-sm p-6 relative">
        <button onClick={onClose} className="absolute left-4 top-4 text-gray-400 hover:text-gray-300">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4 text-primary-700">
          <ShieldCheck className="w-5 h-5" />
          <h3 className="font-bold">درگاه پرداخت جریمه</h3>
        </div>

        {step === 'form' && (
          <form onSubmit={handlePay} className="space-y-3">
            <p className="text-sm text-gray-400">
              مبلغ قابل پرداخت: <span className="font-bold text-white">{(loan.effective_fine_amount ?? loan.fine_amount).toLocaleString()} تومان</span>
            </p>
            <input
              placeholder="شماره کارت (۱۶ رقم)"
              maxLength={19}
              className="w-full neon-field rounded-xl px-3 py-2 tracking-widest text-sm"
              value={card}
              onChange={(e) => setCard(e.target.value.replace(/[^\d]/g, '').replace(/(.{4})/g, '$1 ').trim())}
            />
            <div className="flex items-center gap-2">
              <div className="px-4 py-2 rounded-xl bg-white/10 border border-white/15 font-bold text-white tracking-widest select-none">
                {captcha.a} + {captcha.b} = ؟
              </div>
              <input
                placeholder="کد امنیتی"
                className="flex-1 neon-field rounded-xl px-3 py-2 text-sm"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value.replace(/[^\d]/g, ''))}
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button className="w-full bg-primary-600 text-white py-2.5 rounded-xl font-medium hover:bg-primary-700">
              پرداخت {(loan.effective_fine_amount ?? loan.fine_amount).toLocaleString()} تومان
            </button>
          </form>
        )}

        {step === 'processing' && (
          <div className="py-8 flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-400">در حال ارتباط با بانک...</p>
          </div>
        )}

        {step === 'success' && receipt && (
          <div className="py-4 space-y-2 text-center">
            <CheckCircle className="w-10 h-10 text-green-500 mx-auto" />
            <p className="font-bold text-white">پرداخت با موفقیت انجام شد</p>
            <p className="text-xs text-gray-400">کد پیگیری: {receipt.transaction_id}</p>
            <p className="text-xs text-gray-500">رسید پرداخت به ایمیل شما ارسال شد.</p>
            <button
              onClick={() => onSuccess()}
              className="mt-3 w-full bg-primary-600 text-white py-2.5 rounded-xl font-medium hover:bg-primary-700"
            >
              بازگشت
            </button>
          </div>
        )}

        {step === 'error' && (
          <div className="py-4 space-y-3 text-center">
            <p className="text-sm text-red-500">{error}</p>
            <button onClick={() => setStep('form')} className="w-full bg-gray-100 text-gray-200 py-2.5 rounded-xl font-medium hover:bg-gray-200">
              تلاش مجدد
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function MyLoans() {
  const { refreshProfile } = useAuth()
  const [loans, setLoans] = useState([])
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('loans')
  const [payingLoan, setPayingLoan] = useState(null)

  const load = async () => {
    setLoading(true)
    const [loanRes, resRes] = await Promise.all([
      api.get('/loans/'),
      api.get('/loans/reservations/'),
    ])
    setLoans(loanRes.data.results || loanRes.data)
    setReservations(resRes.data.results || resRes.data)
    setLoading(false)
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 60000)
    return () => clearInterval(interval)
  }, [])

  const handlePaymentSuccess = async () => {
    setPayingLoan(null)
    await load()
    await refreshProfile()
  }

  const cancelReservation = async (id) => {
    await api.post(`/loans/reservations/${id}/cancel/`)
    load()
  }

  const activeLoans = useMemo(
    () => loans.filter((l) => l.status !== 'returned' && (l.effective_fine_amount ?? l.fine_amount) <= 0),
    [loans]
  )
  const readLoans = useMemo(() => loans.filter((l) => l.status === 'returned'), [loans])
  const finedLoans = useMemo(() => loans.filter((l) => (l.effective_fine_amount ?? l.fine_amount) > 0), [loans])

  if (loading) return <Loader />

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold text-white mb-6">امانت‌های من</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setTab('loans')} className={`px-4 py-2 rounded-xl text-sm font-medium ${tab === 'loans' ? 'bg-primary-600 text-white' : 'glass-card border border-white/10 text-gray-300'}`}>
          امانت‌های فعال ({activeLoans.length})
        </button>
        <button onClick={() => setTab('reservations')} className={`px-4 py-2 rounded-xl text-sm font-medium ${tab === 'reservations' ? 'bg-primary-600 text-white' : 'glass-card border border-white/10 text-gray-300'}`}>
          رزروها ({reservations.filter((r) => r.status === 'pending').length})
        </button>
        <button onClick={() => setTab('read')} className={`px-4 py-2 rounded-xl text-sm font-medium ${tab === 'read' ? 'bg-primary-600 text-white' : 'glass-card border border-white/10 text-gray-300'}`}>
          کتاب‌های خوانده‌شده ({readLoans.length})
        </button>
        <button onClick={() => setTab('fines')} className={`px-4 py-2 rounded-xl text-sm font-medium ${tab === 'fines' ? 'bg-primary-600 text-white' : 'glass-card border border-white/10 text-gray-300'}`}>
          جریمه‌ها ({finedLoans.length})
        </button>
      </div>

      {tab === 'loans' && (
        <div className="space-y-3">
          {activeLoans.length === 0 && <p className="text-gray-400 text-sm">هنوز کتابی امانت نگرفته‌اید.</p>}
          {activeLoans.map((loan) => (
            <div key={loan.id} className="glass-card rounded-xl border border-white/5 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <p className="font-bold text-white">{loan.book_detail?.title}</p>
                <p className="text-xs text-gray-400">نویسنده: {loan.book_detail?.author}</p>
                <p className="text-xs text-gray-400 mt-1">
                  تاریخ امانت: {fmt(loan.borrow_date)} | سررسید: {fmt(loan.due_date)}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {loan.is_overdue ? (
                  <span className="flex items-center gap-1 text-red-500 text-sm font-medium">
                    <AlertTriangle className="w-4 h-4" /> {remainingTimeText(loan)}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-amber-500 text-sm font-medium">
                    <Clock className="w-4 h-4" /> {remainingTimeText(loan)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'reservations' && (
        <div className="space-y-3">
          {reservations.length === 0 && <p className="text-gray-400 text-sm">رزروی ندارید.</p>}
          {reservations.map((r) => (
            <div key={r.id} className="glass-card rounded-xl border border-white/5 p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-white">{r.book_detail?.title}</p>
                <p className="text-xs text-gray-400">تاریخ رزرو: {fmt(r.reserved_at)} | وضعیت: {r.status === 'pending' ? 'در انتظار' : r.status === 'fulfilled' ? 'تحویل داده شد (در بخش امانت‌های فعال)' : 'لغوشده'}</p>
              </div>
              {r.status === 'pending' && (
                <button onClick={() => cancelReservation(r.id)} className="text-sm text-red-500 hover:underline">
                  لغو رزرو
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'read' && (
        <div className="space-y-3">
          {readLoans.length === 0 && <p className="text-gray-400 text-sm">هنوز کتابی را بازنگردانده‌اید.</p>}
          {readLoans.map((loan) => (
            <div key={loan.id} className="glass-card rounded-xl border border-white/5 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-white">{loan.book_detail?.title}</p>
                <p className="text-xs text-gray-400">نویسنده: {loan.book_detail?.author}</p>
                <p className="text-xs text-gray-400 mt-1">بازگردانده‌شده در: {fmt(loan.return_date)}</p>
              </div>
              <span className="flex items-center gap-1 text-green-500 text-sm font-medium">
                <BookOpenCheck className="w-4 h-4" /> خوانده‌شده
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === 'fines' && (
        <div className="space-y-3">
          {finedLoans.length === 0 && <p className="text-gray-400 text-sm">جریمه‌ای ندارید.</p>}
          {finedLoans.map((loan) => (
            <div key={loan.id} className="glass-card rounded-xl border border-white/5 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <p className="font-bold text-white">{loan.book_detail?.title}</p>
                <p className="text-xs text-gray-400 mt-1">مبلغ جریمه: {(loan.effective_fine_amount ?? loan.fine_amount).toLocaleString()} تومان</p>
              </div>
              {loan.fine_paid ? (
                <span className="text-xs text-gray-400">جریمه پرداخت‌شده</span>
              ) : (
                <button
                  onClick={() => setPayingLoan(loan)}
                  className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-100 w-fit"
                >
                  <CreditCard className="w-4 h-4" /> پرداخت جریمه ({(loan.effective_fine_amount ?? loan.fine_amount).toLocaleString()} تومان)
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {payingLoan && (
        <PaymentGatewayModal
          loan={payingLoan}
          onClose={() => setPayingLoan(null)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  )
}
