import type { DoseEvent, DoseSlot } from '@/data/types'

/**
 * The week a ring counts (MED-05): the last seven days, plus today's doses once
 * they are settled (ticked, or missed past the grace). A tick therefore fills the
 * ring on Abba's phone and on Rima's Home alike, and a dose still to come never
 * lowers the score.
 */
export function weekTally(events: DoseEvent[], today: string) {
  const counted = events.filter((e) => e.date !== today || e.status === 'taken' || e.status === 'missed')
  return { taken: counted.filter((e) => e.status === 'taken').length, total: counted.length }
}

/**
 * The dose to put in front of the person (MED-04): one due now first, then one
 * that went unticked (it may have been taken and not ticked), then the next one
 * later today. Taken doses are passed over.
 */
export function nextDose(slots: DoseSlot[], events: DoseEvent[], today: string) {
  const statusOf = (slot: DoseSlot) => events.find((e) => e.date === today && e.slot === slot.id)?.status
  for (const status of ['due', 'missed', 'upcoming'] as const) {
    const slot = slots.find((s) => statusOf(s) === status)
    if (slot) return { slot, status }
  }
  return undefined
}
