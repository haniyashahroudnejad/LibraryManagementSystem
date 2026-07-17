import { useState } from 'react'
import { CalendarClock, Bookmark, AlertTriangle } from 'lucide-react'
import LoanManager from '../../components/LoanManager'
import ReservationsAdmin from './ReservationsAdmin'
import OverdueFines from './OverdueFines'

const tabs = [
  { key: 'loans', label: 'امانت‌ها', icon: CalendarClock },
  { key: 'reservations', label: 'رزروها', icon: Bookmark },
  { key: 'fines', label: 'جریمه‌ها و پرداخت‌ها', icon: AlertTriangle },
]

export default function LoanManagement() {
  const [tab, setTab] = useState('loans')

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">امانت‌ها و رزروها</h1>
          <p className="text-sm text-gray-400">تحویل کتاب، رزروها، تاخیرها و جریمه‌ها در یک نگاه</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 bg-white/5 rounded-xl p-1 w-fit flex-wrap">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors ${
              tab === key ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'loans' && <LoanManager />}
      {tab === 'reservations' && <ReservationsAdmin embedded />}
      {tab === 'fines' && <OverdueFines embedded />}
    </div>
  )
}
