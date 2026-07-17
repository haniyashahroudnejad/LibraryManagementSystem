import { Search, Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import AvatarMenu from './AvatarMenu'

export default function TopSearchBar({ value, onChange, onSubmit, placeholder = 'جستجوی کتاب، نویسنده، موضوع...', unreadCount = 0 }) {
  return (
    <div className="flex items-center gap-4 mb-8">
      <form onSubmit={onSubmit} className="flex-1 relative max-w-xl">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neon-purple" />
        <input
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="w-full neon-field rounded-full pr-11 pl-4 py-2.5 text-sm"
        />
      </form>

    </div>
  )
}
