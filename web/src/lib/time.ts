import type { Lang } from '@/state/settings'
import { localizeDigits } from './format'

export type DayPart = 'morning' | 'noon' | 'afternoon' | 'evening' | 'night'

export function dayPart(date: Date): DayPart {
  const h = date.getHours()
  if (h >= 4 && h < 12) return 'morning'
  if (h >= 12 && h < 15) return 'noon'
  if (h >= 15 && h < 18) return 'afternoon'
  if (h >= 18 && h < 21) return 'evening'
  return 'night'
}

/** Bangla names the part of day instead of AM/PM: "রাত ৯:০০", "সকাল ৮:১২". */
function banglaPeriod(hour: number) {
  if (hour >= 4 && hour < 6) return 'ভোর'
  if (hour >= 6 && hour < 12) return 'সকাল'
  if (hour >= 12 && hour < 15) return 'দুপুর'
  if (hour >= 15 && hour < 18) return 'বিকেল'
  if (hour >= 18 && hour < 20) return 'সন্ধ্যা'
  return 'রাত'
}

/**
 * Formats "HH:MM" for reading: "রাত ৯:০০" in Bangla, "9:00 pm" in English.
 * Pass `withPeriod: false` where the part of day is already said nearby
 * (e.g. under a "Morning" label), to avoid "সকাল · সকাল ৮:০০".
 */
export function formatClock(hhmm: string, lang: Lang, { withPeriod = true } = {}): string {
  const [hour, minute] = hhmm.split(':').map(Number)
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  const mm = String(minute).padStart(2, '0')
  if (lang === 'bn') {
    const digits = localizeDigits(`${h12}:${mm}`, 'bn')
    return withPeriod ? `${banglaPeriod(hour)} ${digits}` : digits
  }
  return `${h12}:${mm} ${hour < 12 ? 'am' : 'pm'}`
}
