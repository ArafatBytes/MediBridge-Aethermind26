import type { HealthRecord, LabValue, Medicine } from '@/data/types'

/*
 * The Bridge Pack (BP-01–03): one page built only from the records a person
 * holds. Nothing here is written by a model or typed in by hand, so every
 * line on the sheet can be checked against an original document.
 */

/** What the pack is for; it sets the heading line of the sheet (BP-01). */
export const PURPOSES = ['doctor', 'second', 'abroad'] as const
export type Purpose = (typeof PURPOSES)[number]
/** Treatment abroad is the need the pack was made for (FEATURES §12), so the choice starts there. */
export const DEFAULT_PURPOSE: Purpose = 'abroad'

export interface PackMedicine {
  medicine: Medicine
  /** Date of the first prescription that lists this medicine. */
  since: string
}

export interface PackResult {
  value: LabValue
  date: string
  previous?: { value: number; date: string }
}

export interface Pack {
  /** The prescription the current medicines are read from. */
  latestRx?: HealthRecord
  medicines: PackMedicine[]
  /** One row per kind of lab value: the latest reading and the one before it. */
  results: PackResult[]
  /** Records with results written in words, such as an ultrasound (newest first). */
  reports: HealthRecord[]
  /** Every record, newest first. */
  history: HealthRecord[]
}

export function buildPack(records: HealthRecord[]): Pack {
  const history = [...records].sort((a, b) => b.date.localeCompare(a.date))
  const prescriptions = history.filter((r) => r.type === 'rx')
  const latestRx = prescriptions[0]

  const medicines = (latestRx?.medicines ?? []).map((medicine) => ({
    medicine,
    // "Since" is the oldest prescription that lists the medicine; a stop and restart in between
    // is not detected until records carry course dates (MED-01).
    since: prescriptions.findLast((r) => r.medicines?.some((m) => m.id === medicine.id))?.date ?? latestRx.date,
  }))

  const results: PackResult[] = []
  for (const record of history) {
    for (const value of record.labValues ?? []) {
      const row = results.find((r) => r.value.id === value.id)
      if (!row) results.push({ value, date: record.date })
      else if (!row.previous) row.previous = { value: value.value, date: record.date }
    }
  }

  // The blood group already heads the sheet with the report that verified it; repeated here it would
  // pass a routine blood test off as a written report.
  const reports = history
    .map((r) => ({ ...r, findings: r.findings?.filter((f) => f.label.en !== 'Blood group') }))
    .filter((r) => r.findings?.length)

  return { latestRx, medicines, results, reports, history }
}
