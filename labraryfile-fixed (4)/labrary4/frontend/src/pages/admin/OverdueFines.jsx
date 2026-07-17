import { useEffect, useState } from 'react'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import { AdminCard, EmptyState, fmtDate, fmtDateTime, fmtMoney } from '../../components/AdminUI'

const paymentStatusMeta = {
  success: { label: 'پرداخت‌شده', className: 'bg-green-50 text-green-700' },
  pending: { label: 'در انتظار', className: 'bg-amber-50 text-amber-700' },
  failed: { label: 'ناموفق', className: 'bg-red-50 text-red-700' },
}

export default function OverdueFines({ embedded = false }) {
  const [stats, setStats] = useState(null)
  const [payments, setPayments] = useState([])
  const [error, setError] = useState('')

  const load = async () => {
    const [{ data: statsData }, { data: paymentsData }] = await Promise.all([
      api.get('/dashboard/admin-stats/'),
      api.get('/payments/'),
    ])
    setStats(statsData)
    setPayments((paymentsData.results || paymentsData).sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    ))
  }

  useEffect(() => { load() }, [])

  if (!stats) return <Loader />

  return (
    <div className="space-y-6">
      {!embedded && (
        <div>
          <h1 className="text-2xl font-extrabold text-white">جریمه‌ها و پرداخت‌ها</h1>
          <p className="text-sm text-gray-400">مدیریت جریمه‌های کاربران، تاخیرها و تاریخچه پرداخت‌ها</p>
        </div>
      )}

      {error && <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl p-3">{error}</div>}

      <AdminCard title="امانت‌های دارای تاخیر">
        {stats.overdue_list.length === 0 ? (
          <EmptyState text="در حال حاضر تاخیری ثبت نشده است." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-right border-b">
                  <th className="py-2">کاربر</th>
                  <th>کتاب</th>
                  <th>سررسید</th>
                  <th>روزهای تاخیر</th>
                  <th>جریمه محاسبه‌شده</th>
                </tr>
              </thead>
              <tbody>
                {stats.overdue_list.map((o) => (
                  <tr key={o.loan_id} className="border-b last:border-0">
                    <td className="py-2.5 font-medium text-white">{o.user}</td>
                    <td>{o.book}</td>
                    <td>{fmtDate(o.due_date)}</td>
                    <td>
                      <span className="text-red-500 font-medium">
                        {o.days_late > 0
                          ? `${o.days_late} روز`
                          : `کمتر از ۱ روز (${o.minutes_late} دقیقه)`}
                      </span>
                    </td>
                    <td className="text-gray-300">{fmtMoney(o.fine_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <AdminCard title="تاریخچه پرداخت‌ها">
        {payments.length === 0 ? (
          <EmptyState text="هنوز پرداختی ثبت نشده است." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-right border-b">
                  <th className="py-2">کاربر</th>
                  <th>مبلغ</th>
                  <th>وضعیت</th>
                  <th>کد پیگیری</th>
                  <th>تاریخ پرداخت</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-2.5 font-medium text-white">{p.username || p.user}</td>
                    <td className="text-gray-300">{fmtMoney(p.amount)}</td>
                    <td>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${paymentStatusMeta[p.status]?.className || ''}`}>
                        {paymentStatusMeta[p.status]?.label || p.status}
                      </span>
                    </td>
                    <td className="text-gray-400 text-xs">{p.transaction_id}</td>
                    <td className="text-gray-400">{fmtDateTime(p.created_at)}</td>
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
