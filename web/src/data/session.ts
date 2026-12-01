import { create } from 'zustand'
import type { DoseSlotId, HealthRecord } from './types'

/*
 * What the visitor has done during this visit: who they are viewing the app
 * as, the records they added and the doses they ticked. Records and ticks live
 * in memory only, so reloading the page restores the seed family (plan §5.10,
 * "Reset demo"). From 11 Dec this state lives in Supabase instead.
 */

export const VIEWER_IDS = ['rima', 'abba', 'shahed', 'nabila'] as const
export type ViewerId = (typeof VIEWER_IDS)[number]

const VIEWER_KEY = 'medibridge-viewer'
const isViewer = (value: string | null): value is ViewerId => VIEWER_IDS.includes(value as ViewerId)

/** `?as=nabila` opens the app as that persona; otherwise the tab remembers the last choice. */
function initialViewer(): ViewerId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('as')
    if (isViewer(fromUrl)) {
      sessionStorage.setItem(VIEWER_KEY, fromUrl)
      return fromUrl
    }
    const saved = sessionStorage.getItem(VIEWER_KEY)
    if (isViewer(saved)) return saved
  } catch {
    /* storage unavailable: the default applies */
  }
  return 'rima'
}

export const doseKey = (personId: string, date: string, slot: DoseSlotId) => `${personId}|${date}|${slot}`

interface SessionState {
  /** The person "signed in" on this device (plan §5.10, persona switcher). */
  viewerId: ViewerId
  addedRecords: HealthRecord[]
  /** Extra "led to" links from an existing record to an added one (TL-08). */
  addedLinks: Record<string, string[]>
  /** Ticked doses: `doseKey()` → the time it was ticked, "HH:MM" (MED-04). */
  doseTicks: Record<string, string>
  setViewer: (id: ViewerId) => void
  addRecord: (record: HealthRecord, ledFrom?: string) => void
  removeRecord: (id: string) => void
  tickDose: (personId: string, date: string, slot: DoseSlotId, takenAt: string) => void
  untickDose: (personId: string, date: string, slot: DoseSlotId) => void
}

export const useSession = create<SessionState>((set) => ({
  viewerId: initialViewer(),
  addedRecords: [],
  addedLinks: {},
  doseTicks: {},
  setViewer: (id) => {
    try {
      sessionStorage.setItem(VIEWER_KEY, id)
    } catch {
      /* the choice still holds until the page reloads */
    }
    set({ viewerId: id })
  },
  addRecord: (record, ledFrom) =>
    set((s) => ({
      addedRecords: [...s.addedRecords.filter((r) => r.id !== record.id), record],
      addedLinks: ledFrom
        ? { ...s.addedLinks, [ledFrom]: [...(s.addedLinks[ledFrom] ?? []).filter((id) => id !== record.id), record.id] }
        : s.addedLinks,
    })),
  removeRecord: (id) =>
    set((s) => ({
      addedRecords: s.addedRecords.filter((r) => r.id !== id),
      addedLinks: Object.fromEntries(
        Object.entries(s.addedLinks).map(([from, to]) => [from, to.filter((target) => target !== id)]),
      ),
    })),
  tickDose: (personId, date, slot, takenAt) =>
    set((s) => ({ doseTicks: { ...s.doseTicks, [doseKey(personId, date, slot)]: takenAt } })),
  untickDose: (personId, date, slot) =>
    set((s) => {
      const next = { ...s.doseTicks }
      delete next[doseKey(personId, date, slot)]
      return { doseTicks: next }
    }),
}))
