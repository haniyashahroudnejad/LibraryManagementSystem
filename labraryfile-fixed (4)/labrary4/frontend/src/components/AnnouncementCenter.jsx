import { useEffect, useState } from 'react'
import { Send, Megaphone, Trash2, Sparkles } from 'lucide-react'
import api from '../api/axios'
import Loader from './Loader'
import { EmptyState, fmtDateTime } from './AdminUI'

const TEMPLATES = [
  { label: 'یادآوری بازگشت کتاب', text: 'یادآوری می‌شود کتاب‌های امانت‌گرفته‌شده را در سررسید مقرر بازگردانید تا مشمول جریمه تاخیر نشوید.' },
  { label: 'اطلاعیه کتابخانه', text: 'به اطلاع اعضای محترم می‌رساند کتابخانه در روزهای تعطیل رسمی تعطیل خواهد بود.' },
  { label: 'خبر جدید', text: 'کتاب‌های جدیدی به مجموعه کتابخانه اضافه شده‌اند؛ برای مشاهده به بخش «کتابخانه» سر بزنید.' },
]

export default function AnnouncementCenter() {
  const [message, setMessage] = useState('')
  const [target, setTarget] = useState('all')
  const [username, setUsername] = useState('')
  const [status, setStatus] = useState(null)
  const [sending, setSending] = useState(false)

  const [sent, setSent] = useState([])
  const [loadingSent, setLoadingSent] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  const loadSent = async () => {
    setLoadingSent(true)
    try {
      const { data } = await api.get('/notifications/announcements/')
      setSent(data.results || data)
    } finally {
      setLoadingSent(false)
    }
  }

  useEffect(() => { loadSent() }, [])

  const handleSend = async (e) => {
    e.preventDefault()
    setStatus(null)
    if (!message.trim()) {
      setStatus({ type: 'error', text: 'متن اعلان را وارد کنید.' })
      return
    }
    setSending(true)
    try {
      const { data } = await api.post('/notifications/broadcast/', {
        message: message.trim(),
        target: target === 'all' ? 'all' : username.trim(),
      })
      setStatus({ type: 'success', text: `اعلان برای ${data.recipient_count} کاربر ارسال شد.` })
      setMessage('')
      loadSent()
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.detail || 'ارسال اعلان با خطا مواجه شد.' })
    } finally {
      setSending(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('این اعلامیه از مرکز اعلانات همه گیرندگان حذف می‌شود. ادامه می‌دهید؟')) return
    setDeletingId(id)
    try {
      await api.delete(`/notifications/announcements/${id}/`)
      setSent((prev) => prev.filter((a) => a.id !== id))
    } catch (err) {
      setStatus({ type: 'error', text: 'حذف اعلامیه با خطا مواجه شد.' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="glass-card rounded-2xl border border-white/5 p-5 space-y-4 h-fit">
        <div className="flex items-center gap-2 text-white">
          <Megaphone className="w-5 h-5 text-neon-purple" />
          <h2 className="font-bold">ارسال اعلان جدید</h2>
        </div>
        <p className="text-sm text-gray-400">می‌توانید یک اعلامیه برای همه اعضا یا یک کاربر خاص ثبت کنید. اعلان در «مرکز اعلانات» کاربر نمایش داده می‌شود.</p>

        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setMessage(t.text)}
              className="flex items-center gap-1 text-xs bg-white/5 text-gray-300 px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors"
            >
              <Sparkles className="w-3 h-3" /> {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSend} className="space-y-3">
          <textarea
            rows={4}
            placeholder="متن اعلامیه..."
            className="w-full neon-field rounded-xl px-3 py-2"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={500}
          />

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-sm text-gray-300">
              <input type="radio" checked={target === 'all'} onChange={() => setTarget('all')} />
              همه اعضا
            </label>
            <label className="flex items-center gap-1.5 text-sm text-gray-300">
              <input type="radio" checked={target === 'user'} onChange={() => setTarget('user')} />
              کاربر خاص
            </label>
            {target === 'user' && (
              <input
                placeholder="نام کاربری"
                className="neon-field rounded-lg px-3 py-1.5 text-sm"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            )}
          </div>

          {status && (
            <p className={`text-sm ${status.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>{status.text}</p>
          )}

          <button disabled={sending} className="flex items-center gap-1.5 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-60">
            <Send className="w-4 h-4" /> {sending ? 'در حال ارسال...' : 'ارسال اعلان'}
          </button>
        </form>
      </div>

      <div className="glass-card rounded-2xl border border-white/5 p-5 space-y-3">
        <h2 className="font-bold text-white">اعلان‌های ارسال‌شده</h2>
        {loadingSent ? <Loader /> : (
          sent.length === 0 ? <EmptyState text="هنوز اعلانی ارسال نشده است." /> : (
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pl-1">
              {sent.map((a) => (
                <div key={a.id} className="border border-white/10 rounded-xl p-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-gray-200 leading-6">{a.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {a.target === 'all' ? 'همه اعضا' : `کاربر: ${a.target}`} · {a.recipient_count} گیرنده · {fmtDateTime(a.created_at)}
                    </p>
                  </div>
                  <button
                    disabled={deletingId === a.id}
                    onClick={() => handleDelete(a.id)}
                    className="flex items-center gap-1 text-red-400 hover:text-red-300 text-xs shrink-0 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" /> حذف
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}
