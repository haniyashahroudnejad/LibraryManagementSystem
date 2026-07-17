import { useEffect, useState } from 'react'
import { Bell, BellRing } from 'lucide-react'
import api from '../api/axios'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'

function fmt(date) {
  return new Date(date).toLocaleString('fa-IR')
}

export default function Notifications() {
  const { refreshUnread } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const { data } = await api.get('/notifications/')
    setItems(data.results || data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const markRead = async (id) => {
    await api.post(`/notifications/${id}/mark_read/`)
    await load()
    refreshUnread && refreshUnread()
  }

  const markAll = async () => {
    await api.post('/notifications/mark_all_read/')
    await load()
    refreshUnread && refreshUnread()
  }

  if (loading) return <Loader />

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold text-white">اعلان‌ها</h1>
        {items.some((i) => !i.is_read) && (
          <button onClick={markAll} className="text-sm text-primary-600 font-medium hover:underline">
            علامت‌گذاری همه به‌عنوان خوانده‌شده
          </button>
        )}
      </div>

      <div className="space-y-2">
        {items.length === 0 && <p className="text-gray-400 text-sm">اعلانی ندارید.</p>}
        {items.map((n) => (
          <div
            key={n.id}
            className={`flex items-start gap-3 p-4 rounded-xl border ${n.is_read ? 'glass-card border-white/5' : 'bg-primary-50 border-primary-200'}`}
          >
            {n.is_read ? <Bell className="w-5 h-5 text-gray-300 mt-0.5" /> : <BellRing className="w-5 h-5 text-primary-600 mt-0.5" />}
            <div className="flex-1">
              <p className={`text-sm font-medium ${n.is_read ? 'text-gray-200' : 'text-gray-900'}`}>{n.message}</p>
              <p className={`text-xs mt-1 ${n.is_read ? 'text-gray-400' : 'text-gray-600'}`}>{fmt(n.created_at)}</p>
            </div>
            {!n.is_read && (
              <button onClick={() => markRead(n.id)} className="text-xs text-primary-700 font-medium hover:underline shrink-0">خوانده شد</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
