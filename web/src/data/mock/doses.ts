import { daysAgo } from '@/lib/dates'
import type { DoseEvent, DoseSlot, DoseSlotId } from '../types'

/** Abba's schedule, built from "1+0+1" style patterns on his latest prescription (MED-02). */
export const DOSE_SLOTS: Record<string, DoseSlot[]> = {
  abba: [
    { id: 'morning', time: '08:00', medicineIds: ['comprid80', 'seclo20', 'comet500', 'amdocal5'] },
    { id: 'night', time: '21:00', medicineIds: ['comet500', 'atova10'] },
  ],
}

const GRACE_MINUTES = 120

// Two missed evening doses this week, including last night: the carer's alert (FC-03).
const MISSED = new Set(['1:night', '4:night'])
const TAKEN_AT: Record<DoseSlotId, string[]> = {
  morning: ['08:04', '08:11', '07:58', '08:20', '08:07', '08:15', '08:02'],
  noon: [],
  night: ['21:12', '21:05', '21:18', '21:09', '21:22', '21:03', '21:14'],
}

/** The last seven days plus today, relative to `now`, so the demo always feels live. */
export function buildDoseEvents(personId: string, now = new Date()): DoseEvent[] {
  const slots = DOSE_SLOTS[personId] ?? []
  const events: DoseEvent[] = []

  for (let day = 7; day >= 1; day--) {
    for (const slot of slots) {
      const missed = MISSED.has(`${day}:${slot.id}`)
      events.push({
        personId,
        date: daysAgo(day, now),
        slot: slot.id,
        status: missed ? 'missed' : 'taken',
        takenAt: missed ? undefined : TAKEN_AT[slot.id][day - 1],
      })
    }
  }

  // Today nothing ticks itself: a dose waits ("upcoming"), is "due" from an hour before its time,
  // and counts as "missed" once the two-hour grace has passed unticked, the same grace as the
  // carer's alert (FC-03). The data layer overlays ticks from the session (MED-04).
  const minutesNow = now.getHours() * 60 + now.getMinutes()
  for (const slot of slots) {
    const [h, m] = slot.time.split(':').map(Number)
    const at = h * 60 + m
    events.push({
      personId,
      date: daysAgo(0, now),
      slot: slot.id,
      status: minutesNow < at - 60 ? 'upcoming' : minutesNow < at + GRACE_MINUTES ? 'due' : 'missed',
    })
  }
  return events
}
