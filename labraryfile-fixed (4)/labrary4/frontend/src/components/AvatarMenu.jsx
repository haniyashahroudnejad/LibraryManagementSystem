import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User as UserIcon, LogOut, UserCircle2, Settings, Sun, Moon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function AvatarMenu() {
  const { user, logout } = useAuth()
  const { isLight, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-11 h-11 rounded-full glass-card flex items-center justify-center overflow-hidden hover:shadow-glow-purple transition-shadow"
        title="ستینگ"
      >
        {user?.avatar ? (
          <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
        ) : (
          <UserIcon className="w-5 h-5 text-neon-blue" />
        )}
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-56 glass-card rounded-2xl py-2 z-40 overflow-hidden">
          {user && (
            <div className="px-4 py-2 border-b border-white/5 mb-1 flex items-center gap-2">
              <Settings className="w-4 h-4 text-neon-purple" />
              <p className="text-sm font-bold text-white truncate">ستینگ · {user.username}</p>
            </div>
          )}

          <button
            onClick={() => { setOpen(false); navigate('/profile') }}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            <UserCircle2 className="w-4 h-4 text-neon-blue" /> اصلاح پروفایل
          </button>

          <button
            onClick={() => { toggleTheme() }}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            {isLight ? (
              <Moon className="w-4 h-4 text-neon-purple" />
            ) : (
              <Sun className="w-4 h-4 text-neon-gold" />
            )}
            تنظیم حالت {isLight ? 'شب' : 'روز'}
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neon-orange hover:bg-white/5 transition-colors"
          >
            <LogOut className="w-4 h-4" /> خروج از حساب
          </button>
        </div>
      )}
    </div>
  )
}
