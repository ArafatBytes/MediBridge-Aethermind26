import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { tourBn } from './strings'

export interface TourStep {
  /** Its words live under `tour.steps.<id>` in strings.ts. */
  id: keyof typeof tourBn.steps
  to: string
  /** Which of the five required Round 1 screens this step shows, if any. */
  screen?: number
}

/** Rima's core flow, in the order the Round 1 judges click through it (plan §7, Phase 1). */
export const TOUR_STEPS: readonly TourStep[] = [
  { id: 'home', to: '/home' },
  { id: 'add', to: '/add' },
  { id: 'timeline', to: '/timeline?p=abba', screen: 1 },
  { id: 'record', to: '/records/abba-2026-04-rx' },
  { id: 'explain', to: '/records/abba-2026-04-rx/explain', screen: 2 },
  { id: 'family', to: '/family', screen: 3 },
  { id: 'blood', to: '/blood/request', screen: 4 },
  { id: 'access', to: '/settings/accessibility', screen: 5 },
]

export const pathOf = (to: string) => to.split('?')[0]

interface TourState {
  active: boolean
  /** Index into TOUR_STEPS; TOUR_STEPS.length is the closing card. */
  step: number
  collapsed: boolean
  start: (step: number, collapsed: boolean) => void
  go: (step: number) => void
  setCollapsed: (collapsed: boolean) => void
  end: () => void
}

/** Kept for the tab, so a reload mid-tour continues where it was (plan §5.10). */
export const useTour = create<TourState>()(
  persist(
    (set) => ({
      active: false,
      step: 0,
      collapsed: false,
      start: (step, collapsed) => set({ active: true, step, collapsed }),
      go: (step) => set({ step }),
      setCollapsed: (collapsed) => set({ collapsed }),
      end: () => set({ active: false, step: 0, collapsed: false }),
    }),
    // If sessionStorage is blocked the tour still runs; it just restarts after a reload.
    { name: 'medibridge-tour', storage: createJSONStorage(() => sessionStorage) },
  ),
)
