export type YearMonth = { year: number; month: number } 

const moneyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatMoney(value: number) {
  return moneyFormatter.format(value)
}

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

export function apiDateToIso(value: string): string {
  if (!value) return value
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const [day, month, year] = value.split('/')
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

export function isoToApiDate(iso: string): string {
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

export const formatDate = isoToApiDate

export function formatShortDate(iso: string) {
  const { year, month, day } = splitIso(iso)
  const label = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(
    new Date(year, month - 1, day),
  )
  return label.replace('.', '')
}

export function splitIso(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month, day }
}

export function toIso(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function todayIso() {
  const now = new Date()
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function currentYearMonth(): YearMonth {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

export function isInMonth(iso: string, ym: YearMonth) {
  const { year, month } = splitIso(iso)
  return year === ym.year && month === ym.month
}

export function monthKey(ym: YearMonth) {
  return `${ym.year}-${String(ym.month).padStart(2, '0')}`
}

export function monthKeyOfIso(iso: string) {
  return iso.slice(0, 7)
}

export function shiftMonth(ym: YearMonth, delta: number): YearMonth {
  const date = new Date(ym.year, ym.month - 1 + delta, 1)
  return { year: date.getFullYear(), month: date.getMonth() + 1 }
}

export function daysInMonth(ym: YearMonth) {
  return new Date(ym.year, ym.month, 0).getDate()
}

export function formatMonthLabel(ym: YearMonth) {
  const label = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
    new Date(ym.year, ym.month - 1, 1),
  )
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function formatMonthName(ym: YearMonth) {
  const label = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(
    new Date(ym.year, ym.month - 1, 1),
  )
  return label.charAt(0).toUpperCase() + label.slice(1)
}
