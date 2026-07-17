import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'
import { BookCopy, Users, Undo2, Wallet, AlertCircle, TrendingUp } from 'lucide-react'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import { StatCard, EmptyState, AdminCard, fmtMoney } from '../../components/AdminUI'

const GENRE_COLORS = ['#a855f7', '#f472b6', '#38bdf8', '#2dd4bf', '#fbbf24', '#fb923c', '#818cf8', '#f87171']

const RANGE_OPTIONS = [
  { key: 7, label: '۷ روز اخیر' },
  { key: 30, label: '۳۰ روز اخیر' },
  { key: 90, label: '۹۰ روز اخیر' },
  { key: 365, label: 'یک سال اخیر' },
]

export default function ReportsAdmin() {
  const [days, setDays] = useState(30)
  const [report, setReport] = useState(null)

  useEffect(() => {
    setReport(null)
    api.get('/dashboard/admin-reports/', { params: { days } }).then(({ data }) => setReport(data))
  }, [days])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">گزارش‌ها و تحلیل‌ها</h1>
          <p className="text-sm text-gray-400">تحلیل عملکرد کتابخانه در بازه زمانی انتخابی</p>
        </div>
        <div className="flex items-center gap-1.5 bg-white/5 rounded-xl p-1">
          {RANGE_OPTIONS.map((o) => (
            <button
              key={o.key}
              onClick={() => setDays(o.key)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                days === o.key ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {!report ? <Loader /> : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard icon={BookCopy} label="امانت‌های این بازه" value={report.loans_count} tone="primary" />
            <StatCard icon={Undo2} label="بازگشت‌های این بازه" value={report.returns_count} tone="blue" />
            <StatCard icon={Users} label="اعضای جدید" value={report.new_users_count} tone="violet" />
            <StatCard icon={Wallet} label="جریمه وصول‌شده" value={fmtMoney(report.fines_collected)} tone="amber" />
            <StatCard icon={AlertCircle} label="بدهی معوق فعلی" value={fmtMoney(report.unpaid_fines_total)} tone="red" />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <AdminCard title="محبوب‌ترین کتاب‌ها">
              {report.popular_books.every((b) => b.loan_count === 0) ? (
                <EmptyState text="در این بازه امانتی ثبت نشده است." />
              ) : (
               <div className="flex gap-1">
                  <div className="flex-1">
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={report.popular_books} layout="vertical" margin={{ left: 10, right: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.06)" />

                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />

                        <YAxis type="category" dataKey="title" width={0} tick={false} axisLine={false} tickLine={false} />

                        <Tooltip contentStyle={{ background: '#0e1024', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />

                        <Bar dataKey="loan_count" name="تعداد امانت" fill="#a855f7" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="w-40 flex flex-col justify-around text-right">
                    {report.popular_books.map((book) => (
                      <span key={book.id} className="text-xs text-gray-400 truncate">
                        {book.title}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </AdminCard>

            <AdminCard title="محبوب‌ترین ژانرها">
              {report.popular_genres.length === 0 ? (
                <EmptyState text="در این بازه داده‌ای وجود ندارد." />
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={report.popular_genres} dataKey="loan_count" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3}>
                        {report.popular_genres.map((_, i) => (
                          <Cell key={i} fill={GENRE_COLORS[i % GENRE_COLORS.length]} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#0e1024', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 justify-center mt-2">
                    {report.popular_genres.map((g, i) => (
                      <span key={g.id} className="flex items-center gap-1.5 text-xs text-gray-400">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: GENRE_COLORS[i % GENRE_COLORS.length] }} />
                        {g.name} ({g.loan_count})
                      </span>
                    ))}
                  </div>
                </>
              )}
            </AdminCard>
          </div>

          <AdminCard title="کاربران فعال‌تر">
            {report.active_members.length === 0 ? (
              <EmptyState text="در این بازه فعالیتی ثبت نشده است." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-400 text-right border-b">
                      <th className="py-2">کاربر</th>
                      <th>تعداد امانت در این بازه</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.active_members.map((m) => (
                      <tr key={m.id} className="border-b last:border-0">
                        <td className="py-2.5 font-medium text-white">{m.username}</td>
                        <td className="text-gray-300">{m.loan_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>

          <AdminCard title="روند رشد کتابخانه (۶ ماه اخیر)">
            <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
              <TrendingUp className="w-3.5 h-3.5" /> امانت‌ها، اعضای جدید و جریمه وصول‌شده در هر ماه
            </div>
            {report.growth_trend.every((g) => g.loans === 0 && g.new_users === 0) ? (
              <EmptyState text="هنوز داده‌ای برای نمایش روند رشد وجود ندارد." />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={report.growth_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <Tooltip contentStyle={{ background: '#0e1024', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="loans" name="امانت‌ها" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="new_users" name="اعضای جدید" stroke="#a855f7" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </AdminCard>
        </>
      )}
    </div>
  )
}
