import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Home, Library, Sparkles, Heart, ListChecks, UserCircle2, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const items = [
  { to: '/', label: 'خانه', icon: Home },
  { to: '/library', label: 'کتابخانه', icon: Library },
  { to: '/recommendations', label: 'پیشنهادات', icon: Sparkles },
  { to: '/favorites', label: 'مورد علاقه‌ها', icon: Heart },
  { to: '/my-loans', label: 'امانت‌های من', icon: ListChecks },
  { to: '/profile', label: 'پروفایل', icon: UserCircle2 },
]

export default function Sidebar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { isAdmin } = useAuth()

  const navItems = isAdmin ? [...items, { to: '/admin', label: 'پنل مدیریت', icon: ShieldCheck }] : items

  return (
    <aside
      className={`fixed top-0 right-0 h-screen z-30 flex flex-col items-stretch py-5 transition-all duration-300 ease-out
        bg-[#0a0b1e]/90 backdrop-blur-xl border-l border-white/5
        ${open ? 'w-60' : 'w-[80px]'}`}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        className="mx-auto mb-8 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0
          bg-gradient-to-br from-neon-purple to-neon-pink2 shadow-glow-purple hover:shadow-glow-pink
          transition-shadow duration-300"
        title="کتابخانه"
      >
        <BookOpen className="w-6 h-6 text-white" />
      </button>

      <nav className="flex-1 flex flex-col gap-2 px-3">
        {navItems.map(({ to, label, icon: Icon }) => {
          const active = pathname === to
          return (
            <Link
              key={to}
              to={to}
              className={`group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 overflow-hidden transition-all duration-200
                ${active
                  ? 'bg-gradient-to-l from-neon-purple/30 via-neon-purple/10 to-transparent text-white'
                  : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
              style={active ? { boxShadow: 'inset 0 0 0 1px rgba(168,85,247,0.35), 0 0 22px rgba(168,85,247,0.25)' } : undefined}
            >
              <Icon className={`w-5 h-5 shrink-0 transition-colors ${active ? 'text-neon-pink drop-shadow-[0_0_6px_rgba(244,114,182,0.8)]' : 'group-hover:text-neon-blue'}`} />
              <span
                className={`text-sm font-medium whitespace-nowrap transition-all duration-300
                  ${open ? 'opacity-100 translate-x-0 w-auto' : 'opacity-0 -translate-x-2 w-0'}`}
              >
                {label}
              </span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
