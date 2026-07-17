import { useEffect, useState } from 'react'
import { Ban, CheckCircle2, Search, X, Heart, BookOpen } from 'lucide-react'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import { AdminCard, EmptyState, fmtDate, fmtDateTime, fmtMoney } from '../../components/AdminUI'

const loanStatusMeta = {
  active: { label: 'در حال امانت', className: 'bg-sky-50 text-sky-700' },
  returned: { label: 'بازگردانده‌شده', className: 'bg-green-50 text-green-700' },
  overdue: { label: 'تاخیر دارد', className: 'bg-red-50 text-red-700' },
}

export default function UsersAdmin() {
  const [users, setUsers] = useState(null)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const load = async (q) => {
    const { data } = await api.get('/auth/admin/users/', { params: q ? { search: q } : {} })
    setUsers(data.results || data)
  }

  useEffect(() => { load() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    load(search)
  }

  const openDetail = async (u) => {
    setSelected(u)
    setDetail(null)
    const { data } = await api.get(`/auth/admin/users/${u.id}/`)
    setDetail(data)
  }

  const handleToggleActive = async (u) => {
    setError('')
    setBusyId(u.id)
    try {
      await api.post(`/auth/admin/users/${u.id}/toggle_active/`)
      await load(search)
      if (selected?.id === u.id) {
        const { data } = await api.get(`/auth/admin/users/${u.id}/`)
        setDetail(data)
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'خطا در تغییر وضعیت کاربر')
    } finally {
      setBusyId(null)
    }
  }

  if (!users) return <Loader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">مدیریت کاربران</h1>
        <p className="text-sm text-gray-400">مشاهده اعضا، تاریخچه امانت، علاقه‌مندی‌ها و وضعیت بدهی</p>
      </div>

      {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl p-3">{error}</div>}

      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جست‌وجوی نام کاربری، ایمیل یا نام..."
            className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-xl py-2 pr-9 pl-3 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
        <button type="submit" className="text-xs font-medium bg-primary-600 text-white px-4 py-2 rounded-xl hover:bg-primary-700">
          جست‌وجو
        </button>
      </form>

      <AdminCard title={`لیست کاربران (${users.length})`}>
        {users.length === 0 ? (
          <EmptyState text="کاربری یافت نشد." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-right border-b">
                  <th className="py-2">کاربر</th>
                  <th>ایمیل</th>
                  <th>امانت فعال</th>
                  <th>بدهی</th>
                  <th>وضعیت حساب</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b last:border-0">
                    <td className="py-2.5">
                      <button onClick={() => openDetail(u)} className="font-medium text-white hover:text-primary-400 text-right">
                        {u.first_name || u.last_name ? `${u.first_name} ${u.last_name}` : u.username}
                        <span className="block text-xs text-gray-500">{u.username}</span>
                      </button>
                    </td>
                    <td className="text-gray-400">{u.email || '—'}</td>
                    <td className="text-gray-300">{u.active_loans_count}</td>
                    <td>
                      {u.unpaid_fine_total > 0
                        ? <span className="text-rose-600 font-semibold">{fmtMoney(u.unpaid_fine_total)}</span>
                        : <span className="text-gray-500">ندارد</span>}
                    </td>
                    <td>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${u.is_active ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {u.is_active ? 'فعال' : 'مسدود'}
                      </span>
                    </td>
                    <td>
                      <button
                        disabled={busyId === u.id}
                        onClick={() => handleToggleActive(u)}
                        className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium disabled:opacity-50 ${
                          u.is_active ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'
                        }`}
                      >
                        {u.is_active ? <><Ban className="w-3.5 h-3.5" /> مسدود کردن</> : <><CheckCircle2 className="w-3.5 h-3.5" /> فعال‌سازی</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelected(null)}>
          <div
            className="bg-[#0e1024] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-lg">{selected.username}</h3>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!detail ? <Loader /> : (
              <>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <p className="text-gray-400">ایمیل: <span className="text-white">{detail.email || '—'}</span></p>
                  <p className="text-gray-400">تلفن: <span className="text-white">{detail.phone_number || '—'}</span></p>
                  <p className="text-gray-400">تاریخ عضویت: <span className="text-white">{fmtDate(detail.date_joined)}</span></p>
                  <p className="text-gray-400">بدهی فعلی: <span className={detail.unpaid_fine_total > 0 ? 'text-rose-500 font-semibold' : 'text-white'}>{fmtMoney(detail.unpaid_fine_total)}</span></p>
                </div>

                <div>
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-white mb-2"><BookOpen className="w-4 h-4" /> تاریخچه امانت‌ها</h4>
                  {detail.loan_history.length === 0 ? <EmptyState text="این کاربر تاکنون امانتی نداشته است." /> : (
                    <div className="space-y-2 max-h-52 overflow-y-auto">
                      {detail.loan_history.map((l) => (
                        <div key={l.id} className="flex items-center justify-between text-xs bg-white/5 rounded-lg px-3 py-2">
                          <span className="text-gray-200">{l.book_detail?.title}</span>
                          <span className={`px-2 py-0.5 rounded-full ${loanStatusMeta[l.status]?.className || ''}`}>
                            {loanStatusMeta[l.status]?.label || l.status}
                          </span>
                          <span className="text-gray-500">{fmtDateTime(l.borrow_date)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-white mb-2"><Heart className="w-4 h-4" /> علاقه‌مندی‌ها</h4>
                  {detail.favorite_books.length === 0 ? <EmptyState text="این کاربر کتابی را علاقه‌مند نکرده است." /> : (
                    <div className="flex flex-wrap gap-2">
                      {detail.favorite_books.map((b) => (
                        <span key={b.id} className="text-xs bg-white/5 text-gray-200 rounded-full px-3 py-1.5">{b.title}</span>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
