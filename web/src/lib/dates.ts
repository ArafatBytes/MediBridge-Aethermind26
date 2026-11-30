/** Date helpers that work on local calendar days, not UTC instants. */

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** ISO date `days` days before today. */
export function daysAgo(days: number, today = new Date()): string {
  return toISODate(addDays(startOfDay(today), -days))
}

/** ISO date `days` days after today. */
export function daysFromNow(days: number, today = new Date()): string {
  return toISODate(addDays(startOfDay(today), days))
}

export function daysBetween(fromISO: string, toISO: string): number {
  const [a, b] = [fromISO, toISO].map((v) => {
    const [y, m, d] = v.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  })
  return Math.round((b - a) / 86_400_000)
}
