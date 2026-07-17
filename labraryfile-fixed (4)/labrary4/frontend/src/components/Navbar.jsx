import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, LayoutDashboard, ListChecks, Bell, LogOut, User as UserIcon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-primary-700 font-extrabold text-lg">
          <BookOpen className="w-6 h-6" />
          کتابخانه آنلاین
        </Link>

        {user && (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link to="/" className="hover:text-primary-600">کتاب‌ها</Link>
            <Link to="/my-loans" className="hover:text-primary-600 flex items-center gap-1">
              <ListChecks className="w-4 h-4" /> امانت‌های من
            </Link>
            <Link to="/notifications" className="hover:text-primary-600 flex items-center gap-1">
              <Bell className="w-4 h-4" /> اعلان‌ها
            </Link>
            {isAdmin && (
              <Link to="/admin" className="hover:text-primary-600 flex items-center gap-1">
                <LayoutDashboard className="w-4 h-4" /> داشبورد مدیریت
              </Link>
            )}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {user ? (
            <>
              {user.is_fined && (
                <span className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded-full font-medium">
                  دارای جریمه
                </span>
              )}
              <Link to="/profile" className="flex items-center gap-1 text-sm text-gray-700">
                <UserIcon className="w-4 h-4" /> {user.username}
              </Link>
              <button onClick={handleLogout} className="text-gray-400 hover:text-red-500" title="خروج">
                <LogOut className="w-5 h-5" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-primary-600">ورود</Link>
              <Link to="/register" className="text-sm font-medium bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
                ثبت‌نام
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
