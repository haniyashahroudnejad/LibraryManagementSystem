import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts'
import {
  Users, BookOpen, Layers, AlertTriangle, ArrowDownCircle, ArrowUpCircle,
  UserPlus, BookmarkPlus,
} from 'lucide-react'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import { StatCard, EmptyState, AdminCard, fmtDateTime } from '../../components/AdminUI'

const GENRE_COLORS = ['#a855f7', '#f472b6', '#38bdf8', '#2dd4bf', '#fbbf24', '#fb923c']

const ACTIVITY_ICON = {
  borrow: { icon: ArrowUpCircle, color: 'text-sky-400' },
  return: { icon: ArrowDownCircle, color: 'text-green-400' },
  reservation: { icon: BookmarkPlus, color: 'text-amber-400' },
  user: { icon: UserPlus, color: 'text-neon-pink' },
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/dashboard/admin-stats/').then(({ data }) => setStats(data))
  }, [])

  if (!stats) return <Loader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">داشبورد مدیریتی</h1>
        <p className="text-sm text-gray-400">نمای کلی وضعیت کتابخانه، کاربران و امانت‌ها</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="تعداد کاربران" value={stats.total_users} tone="blue" />
        <StatCard icon={BookOpen} label="تعداد کتاب‌ها" value={stats.total_books} tone="primary" />
        <StatCard icon={Layers} label="کتاب‌های امانت داده‌شده" value={stats.borrowed_now} tone="violet" />
        <StatCard icon={AlertTriangle} label="کتاب‌های دارای تاخیر" value={stats.overdue_count} tone="red" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <AdminCard title="محبوب‌ترین ژانرها">
          {stats.popular_genres.length === 0 ? <EmptyState text="هنوز داده‌ای برای نمایش وجود ندارد." /> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={stats.popular_genres}
                  dataKey="loan_count"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {stats.popular_genres.map((_, i) => (
                    <Cell key={i} fill={GENRE_COLORS[i % GENRE_COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#0e1024', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                  itemStyle={{ color: '#ffffff' }}
                  labelStyle={{ color: '#ffffff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
          {stats.popular_genres.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 justify-center mt-2">
              {stats.popular_genres.map((g, i) => (
                <span key={g.id} className="flex items-center gap-1.5 text-xs text-gray-400">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: GENRE_COLORS[i % GENRE_COLORS.length] }} />
                  {g.name} ({g.loan_count})
                </span>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard title="روند امانت‌های هفته اخیر">
          {stats.weekly_loans.every((d) => d.count === 0) ? (
            <EmptyState text="در هفته اخیر امانتی ثبت نشده است." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={stats.weekly_loans}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <Tooltip
                  contentStyle={{ background: '#0e1024', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                  itemStyle={{ color: '#ffffff' }}
                  labelStyle={{ color: '#ffffff' }}
                />
                <Line type="monotone" dataKey="count" name="تعداد امانت" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 4, fill: '#38bdf8' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </AdminCard>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
          <AdminCard title="محبوب‌ترین کتاب‌ها">
            {stats.popular_books.every((b) => b.loan_count === 0) ? (
              <EmptyState text="در این بازه امانتی ثبت نشده است." />
            ) : (
              <div className="flex gap-1">
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={stats.popular_books} layout="vertical" margin={{ left: 10, right: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.06)" />

                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />

                      <YAxis type="category" dataKey="title" width={0} tick={false} axisLine={false} tickLine={false} />

                      <Tooltip contentStyle={{ background: '#0e1024', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />

                      <Bar dataKey="loan_count" name="تعداد امانت" fill="#a855f7" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="w-40 flex flex-col justify-around text-right">
                  {stats.popular_books.map((book) => (
                    <span key={book.id} className="text-xs text-gray-400 truncate">
                      {book.title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </AdminCard>

        <AdminCard title="فعالیت‌های اخیر">
          {stats.recent_activity.length === 0 ? <EmptyState text="فعالیتی ثبت نشده است." /> : (
            <div className="space-y-3 max-h-[240px] overflow-y-auto pl-1">
              {stats.recent_activity.map((a, i) => {
                const cfg = ACTIVITY_ICON[a.type] || ACTIVITY_ICON.borrow
                const Icon = cfg.icon
                return (
                  <div key={i} className="flex items-start gap-3">
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${cfg.color}`} />
                    <div className="min-w-0">
                      <p className="text-sm text-gray-200">{a.text}</p>
                      <p className="text-xs text-gray-500">{fmtDateTime(a.timestamp)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  )
}
