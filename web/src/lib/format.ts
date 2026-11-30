import type { Lang } from '@/state/settings'

const LOCALE: Record<Lang, string> = { bn: 'bn-BD', en: 'en-GB' }
const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯'

/** Parse a `YYYY-MM-DD` string as a local calendar date (no timezone shift). */
export function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

function toDate(value: Date | string): Date {
  return typeof value === 'string' ? parseISODate(value) : value
}

/** Numbers in the reader's script: ১২৩ in Bangla, 123 in English. */
export function formatNumber(value: number, lang: Lang, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(LOCALE[lang], options).format(value)
}

export function formatDate(
  value: Date | string,
  lang: Lang,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
) {
  return new Intl.DateTimeFormat(LOCALE[lang], options).format(toDate(value))
}

export function formatTime(value: Date, lang: Lang) {
  return new Intl.DateTimeFormat(LOCALE[lang], { hour: 'numeric', minute: '2-digit' }).format(value)
}

export function formatTaka(value: number, lang: Lang) {
  return `৳${formatNumber(value, lang)}`
}

/** Swap ASCII digits for Bangla digits inside free text when reading in Bangla. */
export function localizeDigits(text: string, lang: Lang) {
  return lang === 'bn' ? text.replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]) : text
}
