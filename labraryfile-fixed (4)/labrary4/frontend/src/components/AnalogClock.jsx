import { useEffect, useRef, useState } from 'react'
import { gregorianToJalali, getJalaliMonthGrid, JALALI_MONTHS, JALALI_WEEKDAYS } from '../utils/jalali'

export default function AnalogClock() {
  const [now, setNow] = useState(new Date())
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const seconds = now.getSeconds()
  const minutes = now.getMinutes()
  const hours = now.getHours() % 12

  const secDeg = seconds * 6
  const minDeg = minutes * 6 + seconds * 0.1
  const hourDeg = hours * 30 + minutes * 0.5

  const today = gregorianToJalali(now)
  const weeks = getJalaliMonthGrid(today.jy, today.jm)
  const weekday = JALALI_WEEKDAYS[(now.getDay() + 1) % 7]
  const weekdayFull = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'][now.getDay()]

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative w-11 h-11 rounded-full glass-card flex items-center justify-center hover:shadow-glow-blue transition-shadow"
        title="ساعت و تقویم"
      >
        <svg viewBox="0 0 40 40" className="w-7 h-7">
          <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" className="text-gray-400" strokeWidth="1.5" />
          {[...Array(12)].map((_, i) => {
            const a = (i * 30 * Math.PI) / 180
            const x1 = 20 + 15 * Math.sin(a)
            const y1 = 20 - 15 * Math.cos(a)
            const x2 = 20 + 17 * Math.sin(a)
            const y2 = 20 - 17 * Math.cos(a)
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" className="text-gray-500" strokeWidth="1" />
          })}
          <line x1="20" y1="20" x2={20 + 9 * Math.sin((hourDeg * Math.PI) / 180)} y2={20 - 9 * Math.cos((hourDeg * Math.PI) / 180)} stroke="currentColor" className="text-white" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="20" x2={20 + 13 * Math.sin((minDeg * Math.PI) / 180)} y2={20 - 13 * Math.cos((minDeg * Math.PI) / 180)} stroke="currentColor" className="text-neon-blue" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="20" y1="20" x2={20 + 15 * Math.sin((secDeg * Math.PI) / 180)} y2={20 - 15 * Math.cos((secDeg * Math.PI) / 180)} stroke="#f472b6" strokeWidth="1" strokeLinecap="round" />
          <circle cx="20" cy="20" r="1.4" fill="#f472b6" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-80 glass-card rounded-2xl p-4 z-40 origin-top animate-[float_0.01s]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-bold text-white">{weekdayFull} {today.jd} {JALALI_MONTHS[today.jm - 1]} {today.jy}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {String(now.getHours()).padStart(2, '0')}:{String(now.getMinutes()).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-gray-500 mb-1">
            {JALALI_WEEKDAYS.map((w, i) => <span key={i}>{w}</span>)}
          </div>

          <div className="flex flex-col gap-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-cols-7 gap-1">
                {week.map((d, di) => {
                  const isToday = d === today.jd
                  return (
                    <div key={di} className="flex items-center justify-center h-8">
                      {d && (
                        <span
                          className={`w-7 h-7 flex items-center justify-center rounded-full text-xs transition-colors
                            ${isToday
                              ? 'bg-gradient-to-br from-neon-purple to-neon-pink2 text-white font-bold shadow-glow-purple'
                              : 'text-gray-300'}`}
                        >
                          {d}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
