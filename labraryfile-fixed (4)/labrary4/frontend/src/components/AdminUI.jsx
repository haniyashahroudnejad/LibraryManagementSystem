export const fmtDate = (d) => new Date(d).toLocaleDateString('fa-IR')
export const fmtDateTime = (d) => new Date(d).toLocaleString('fa-IR')
export const fmtMoney = (n) => new Intl.NumberFormat('fa-IR').format(n || 0) + ' تومان'

const tones = {
  primary: 'from-primary-500 to-primary-600',
  amber: 'from-amber-400 to-amber-500',
  red: 'from-red-400 to-red-500',
  rose: 'from-rose-400 to-rose-500',
  blue: 'from-sky-400 to-sky-500',
  violet: 'from-violet-400 to-violet-500',
}

export function StatCard({ icon: Icon, label, value, tone = 'primary', suffix }) {
  return (
    <div className="glass-card rounded-2xl border border-white/5 shadow-none p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center bg-gradient-to-br ${tones[tone]} shadow-none`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-extrabold text-white leading-tight">
          {value}
          {suffix && <span className="text-sm font-medium text-gray-400 mr-1">{suffix}</span>}
        </p>
        <p className="text-sm text-gray-400 truncate">{label}</p>
      </div>
    </div>
  )
}

export function EmptyState({ text }) {
  return <p className="text-sm text-gray-400 text-center py-8">{text}</p>
}

export function AdminCard({ title, children, className = '' }) {
  return (
    <div className={`glass-card rounded-2xl border border-white/5 shadow-none p-5 ${className}`}>
      {title && <h2 className="font-bold text-white mb-4">{title}</h2>}
      {children}
    </div>
  )
}
