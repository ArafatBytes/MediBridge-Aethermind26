import { useTranslation } from 'react-i18next'
import type { HealthRecord, RecordType } from '@/data/types'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { formatDate } from '@/lib/format'

/** A prescription, or a lab report with measured values. A scan or biopsy report has no values the explainer can read yet. */
export const isExplainable = (r: HealthRecord) => r.type === 'rx' || (r.type === 'lab' && !!r.labValues?.length)

/** Doses per part of day from a pattern like "1+0+1" or "½+0+½". */
export function parsePattern(pattern: string): [number, number, number] {
  const parts = pattern.split('+').map((p) => {
    const v = p.trim()
    if (v === '½') return 0.5
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
  })
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0]
}

/** Shared words for records: type names, dates and a one-line screen-reader description. */
export function useRecordText() {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()

  const typeLabel = (type: RecordType) => t(`record.${type}`)
  const longDate = (iso: string) => formatDate(iso, lang, { day: 'numeric', month: 'long', year: 'numeric' })
  const shortDate = (iso: string) => formatDate(iso, lang, { day: 'numeric', month: 'short', year: 'numeric' })
  const monthYear = (iso: string) => formatDate(iso, lang, { month: 'short', year: 'numeric' })
  const describe = (record: HealthRecord) =>
    `${typeLabel(record.type)}, ${longDate(record.date)}. ${L(record.title)}. ${L(record.summary)}`

  return { typeLabel, longDate, shortDate, monthYear, describe, L, lang, t }
}
