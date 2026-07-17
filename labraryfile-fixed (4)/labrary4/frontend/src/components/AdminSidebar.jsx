import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Library, CalendarClock, Megaphone, MessageSquare, Settings, ArrowRight, Users, BarChart3, UserCircle } from 'lucide-react'

const items = [
  { to: '/admin', label: 'داشبورد', icon: LayoutDashboard, emoji: '🏠' },
  { to: '/admin/library', label: 'کتابخانه', icon: Library, emoji: '📚' },
  { to: '/admin/users', label: 'کاربران', icon: Users, emoji: '👥' },
  { to: '/admin/loans', label: 'امانت‌ها و رزروها', icon: CalendarClock, emoji: '📖' },
  { to: '/admin/reviews', label: 'نظرات', icon: MessageSquare, emoji: '💬' },
  { to: '/admin/announcements', label: 'اعلانات', icon: Megaphone, emoji: '🔔' },
  { to: '/admin/settings', label: 'تنظیمات کتابخانه', icon: Settings, emoji: '⚙️' },
  { to: '/admin/reports', label: 'گزارش‌ها', icon: BarChart3, emoji: '📊' },
  { to: '/admin/profile', label: 'پروفایل مدیر', icon: UserCircle, emoji: '👤' },
]

export default function AdminSidebar() {
  const { pathname } = useLocation()

  return (
    <aside
      className="fixed top-0 right-[80px] h-screen z-20 w-64 flex flex-col py-6 px-3
        bg-[#0a0b1e]/90 backdrop-blur-xl border-l border-white/5"
    >
      <div className="px-2 mb-6">
        <p className="text-xs text-gray-500">پنل مدیریت</p>
        <h2 className="text-lg font-extrabold text-white">کتابخانه آنلاین</h2>
      </div>

      <nav className="flex-1 flex flex-col gap-1.5">
        {items.map(({ to, label, emoji }) => {
          const active = pathname === to
          return (
            <Link
              key={to}
              to={to}
              className={`group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 overflow-hidden transition-all duration-200
                ${active
                  ? 'bg-gradient-to-l from-neon-purple/30 via-neon-purple/10 to-transparent text-white'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              style={active ? { boxShadow: 'inset 0 0 0 1px rgba(168,85,247,0.35), 0 0 22px rgba(168,85,247,0.25)' } : undefined}
            >
              <span className="text-base leading-none">{emoji}</span>
              <span className="text-sm font-medium whitespace-nowrap">{label}</span>
            </Link>
          )
        })}
      </nav>

      <Link
        to="/"
        className="flex items-center gap-2 text-xs text-gray-500 hover:text-white px-3.5 py-2.5 rounded-xl hover:bg-white/5 transition-colors"
      >
        <ArrowRight className="w-4 h-4" /> بازگشت به سایت
      </Link>
    </aside>
  )
}
