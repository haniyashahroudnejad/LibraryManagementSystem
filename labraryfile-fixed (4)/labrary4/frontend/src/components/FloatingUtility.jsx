import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import AvatarMenu from './AvatarMenu'
import AnalogClock from './AnalogClock'

export default function FloatingUtility({ unreadCount = 0 }) {
  return (
    <div className="fixed top-5 left-6 z-30 flex items-center gap-3">
      <AnalogClock />

      <Link
        to="/notifications"
        className="relative w-11 h-11 rounded-2xl glass-card flex items-center justify-center text-gray-200 hover:text-white transition-colors"
      >
        <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'animate-ring' : ''}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -left-0.5 w-3 h-3 rounded-full bg-red-500 border-2 border-[#0a0b1e] shadow-glow-pink" />
        )}
      </Link>

      <AvatarMenu />
    </div>
  )
}
