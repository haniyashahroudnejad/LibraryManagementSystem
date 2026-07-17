// Minimal Gregorian <-> Jalali (Persian/Shamsi) calendar conversion.
// Based on the well-known public-domain algorithm by Kazimierz M. Borkowski / jalaali-js.

function div(a, b) {
  return ~~(a / b)
}

function jalCal(jy) {
  const breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
    2192, 2262, 2324, 2394, 2456, 3178,
  ]
  const bl = breaks.length
  const gy = jy + 621
  let leapJ = -14
  let jp = breaks[0]
  let jump = 0
  if (jy < jp || jy >= breaks[bl - 1]) {
    throw new Error('Invalid Jalali year ' + jy)
  }
  let n, i
  for (i = 1; i < bl; i += 1) {
    const jm = breaks[i]
    jump = jm - jp
    if (jy < jm) break
    leapJ = leapJ + div(jump, 33) * 8 + div(jump % 33, 4)
    jp = jm
  }
  n = jy - jp
  leapJ = leapJ + div(n, 33) * 8 + div((n % 33) + 3, 4)
  if (jump % 33 === 4 && jump - n === 4) leapJ += 1
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
  let leap = ((n + 1) % 33) - 1
  if (leap === -1) leap = 4
  return { leap, gy, march }
}

function g2d(gy, gm, gd) {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * ((gm + 9) % 12) + 2, 5) +
    gd -
    34840408
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752
  return d
}

function d2j(jdn) {
  const gy = d2g(jdn).gy
  let jy = gy - 621
  const r = jalCal(jy)
  const jdn1f = g2d(gy, 3, r.march)
  let k = jdn - jdn1f
  if (k >= 0) {
    if (k <= 185) {
      const jm = 1 + div(k, 31)
      const jd = (k % 31) + 1
      return { jy, jm, jd }
    }
    k -= 186
  } else {
    jy -= 1
    k += 179
    if (r.leap === 1) k += 1
  }
  const jm = 7 + div(k, 30)
  const jd = (k % 30) + 1
  return { jy, jm, jd }
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
  const i = div((j % 1461), 4) * 5 + 308
  const gd = div(i % 153, 5) + 1
  const gm = ((div(i, 153) % 12) + 1)
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6)
  return { gy, gm, gd }
}

export function gregorianToJalali(date) {
  const jdn = g2d(date.getFullYear(), date.getMonth() + 1, date.getDate())
  const { jy, jm, jd } = d2j(jdn)
  return { jy, jm, jd }
}

function jalaaliToDaysInMonth(jy, jm) {
  if (jm <= 6) return 31
  if (jm <= 11) return 30
  const r = jalCal(jy)
  return r.leap === 1 ? 30 : 29
}

export const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
]

export const JALALI_WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']

// Returns a matrix of the given Jalali month, weeks x 7, with day numbers (0 = empty cell)
export function getJalaliMonthGrid(jy, jm) {
  // Find gregorian date for the 1st of this jalali month by scanning from an estimate
  // Use jalCal to get march offset for year
  const r = jalCal(jy)
  const jdn1f = g2d(r.gy, 3, r.march)
  let dayOffset = 0
  for (let m = 1; m < jm; m += 1) {
    dayOffset += jalaaliToDaysInMonth(jy, m)
  }
  const firstDayJdn = jdn1f + dayOffset
  const firstGreg = d2g(firstDayJdn)
  const firstDate = new Date(firstGreg.gy, firstGreg.gm - 1, firstGreg.gd)
  // Persian week starts Saturday (6 in JS getDay where Sunday=0 -> Saturday=6)
  const jsDay = firstDate.getDay() // 0=Sun..6=Sat
  const startOffset = (jsDay + 1) % 7 // convert so Saturday=0

  const daysInMonth = jalaaliToDaysInMonth(jy, jm)
  const cells = []
  for (let i = 0; i < startOffset; i += 1) cells.push(null)
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}
