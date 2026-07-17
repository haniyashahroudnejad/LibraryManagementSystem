import { useEffect, useState } from 'react'
import { PackageCheck, XCircle } from 'lucide-react'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import { AdminCard, EmptyState, fmtDateTime } from '../../components/AdminUI'

const statusMeta = {
  pending: { label: 'در انتظار', className: 'bg-amber-50 text-amber-700' },
  fulfilled: { label: 'آماده تحویل / تحویل‌شده', className: 'bg-green-50 text-green-700' },
  cancelled: { label: 'لغوشده', className: 'bg-gray-100 text-gray-500' },
}

export default function ReservationsAdmin({ embedded = false }) {
  const [reservations, setReservations] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('pending')

  const load = async () => {
    const { data } = await api.get('/loans/reservations/')
    setReservations(data.results || data)
  }

  useEffect(() => { load() }, [])

  const handleDeliver = async (r) => {
    setError('')
    setBusyId(r.id)
    try {
      await api.post(`/loans/reservations/${r.id}/deliver/`)
      await load()
    } catch (err) {
      setError(err.response?.data?.detail || 'خطا در تحویل کتاب')
    } finally {
      setBusyId(null)
    }
  }

  const handleCancel = async (r) => {
    setError('')
    setBusyId(r.id)
    try {
      await api.post(`/loans/reservations/${r.id}/cancel/`)
      await load()
    } catch (err) {
      setError(err.response?.data?.detail || 'خطا در لغو رزرو')
    } finally {
      setBusyId(null)
    }
  }

  if (!reservations) return <Loader />

  const visible = filter === 'all' ? reservations : reservations.filter((r) => r.status === filter)

  return (
    <div className="space-y-6">
      {!embedded && (
        <div>
          <h1 className="text-2xl font-extrabold text-white">رزروها</h1>
          <p className="text-sm text-gray-400">مدیریت درخواست‌های رزرو کتاب</p>
        </div>
      )}
      <div className="flex items-center gap-1.5 bg-white/5 rounded-xl p-1 w-fit">
          {[
            { key: 'pending', label: 'در انتظار' },
            { key: 'fulfilled', label: 'تحویل‌شده' },
            { key: 'cancelled', label: 'لغوشده' },
            { key: 'all', label: 'همه' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                filter === f.key ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

      {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl p-3">{error}</div>}

      <AdminCard title="لیست رزروها">
        {visible.length === 0 ? (
          <EmptyState text="رزروی برای نمایش وجود ندارد." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-right border-b">
                  <th className="py-2">کاربر</th>
                  <th>کتاب</th>
                  <th>تاریخ رزرو</th>
                  <th>وضعیت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="py-2.5 font-medium text-white">{r.username}</td>
                    <td>{r.book_detail?.title}</td>
                    <td className="text-gray-400">{fmtDateTime(r.reserved_at)}</td>
                    <td>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusMeta[r.status]?.className || ''}`}>
                        {statusMeta[r.status]?.label || r.status}
                      </span>
                    </td>
                    <td>
                      {r.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            disabled={busyId === r.id}
                            onClick={() => handleDeliver(r)}
                            className="flex items-center gap-1 text-xs bg-primary-50 text-primary-700 px-3 py-1.5 rounded-lg font-medium hover:bg-primary-100 disabled:opacity-50"
                          >
                            <PackageCheck className="w-3.5 h-3.5" /> تحویل کتاب
                          </button>
                          <button
                            disabled={busyId === r.id}
                            onClick={() => handleCancel(r)}
                            className="flex items-center gap-1 text-xs bg-rose-50 text-rose-700 px-3 py-1.5 rounded-lg font-medium hover:bg-rose-100 disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" /> لغو
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  )
}
