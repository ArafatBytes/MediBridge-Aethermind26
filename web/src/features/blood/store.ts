import { useMemo } from 'react'
import { create } from 'zustand'
import { useDonors } from '@/data/hooks'
import { useSession, type ViewerId } from '@/data/session'
import type { BloodGroup, Donor } from '@/data/types'

/*
 * What happened in Blood Bridge during this visit: the request a family sent,
 * what a donor answered and what a donor changed about their own card. It lives
 * in memory only, like the session store, so a reload restores the seed data.
 * From 11 Dec these become rows in Supabase.
 */

export type When = 'asap' | 'today' | 'tomorrow'
export type Answer = 'yes' | 'no'
export type ShareKey = Donor['shares'][number]
export type DonorFlag = 'remind' | 'unavailable' | 'optedIn'

export interface BloodRequest {
  /** The persona who sent it; null for the built-in sample on the donor home. */
  fromViewerId: ViewerId | null
  /** The family member who needs blood; null for "someone else". */
  personId: string | null
  group: BloodGroup
  units: number
  hospitalId: string
  when: When
  /** "HH:MM", used when `when` is today or tomorrow. */
  time: string
  /** Seconds from opening the screen to seeing the donors (BB-03). */
  seconds: number
  /** The donors the family chose to ask. */
  donorIds: string[]
}

type DonorEdit = Partial<Pick<Donor, 'shares' | 'screening' | 'screenedOn'>>

interface BloodState {
  request: BloodRequest | null
  /** Donor id → their reply to the current request. */
  answers: Record<string, Answer>
  /** Donor id → what they changed on their own card (BB-07, SUP-08). */
  edits: Record<string, DonorEdit>
  /** Person id → the simulated switches on the donor home (BB-09, SUP-08). */
  flags: Record<string, Partial<Record<DonorFlag, boolean>>>
  send: (request: BloodRequest) => void
  clear: () => void
  answer: (donorId: string, answer: Answer | null) => void
  edit: (donorId: string, edit: DonorEdit) => void
  setFlag: (personId: string, flag: DonorFlag, on: boolean) => void
}

export const useBlood = create<BloodState>((set) => ({
  request: null,
  answers: {},
  edits: {},
  flags: {},
  // A new request starts with no replies, including any given to the sample.
  send: (request) => set({ request, answers: {} }),
  clear: () => set({ request: null, answers: {} }),
  answer: (donorId, answer) =>
    set((s) => {
      const answers = { ...s.answers }
      if (answer) answers[donorId] = answer
      else delete answers[donorId]
      return { answers }
    }),
  edit: (donorId, edit) => set((s) => ({ edits: { ...s.edits, [donorId]: { ...s.edits[donorId], ...edit } } })),
  setFlag: (personId, flag, on) =>
    set((s) => ({ flags: { ...s.flags, [personId]: { ...s.flags[personId], [flag]: on } } })),
}))

/** The donors with their own changes applied, so a family sees what the donor just chose to share (BB-07). */
export function useBloodDonors() {
  const query = useDonors()
  const edits = useBlood((s) => s.edits)
  const donors = useMemo(
    () => query.data?.map((d) => (edits[d.id] ? { ...d, ...edits[d.id] } : d)),
    [query.data, edits],
  )
  return { donors, isPending: query.isPending }
}

/**
 * A demo shortcut between the two sides of one request: open a screen as
 * another persona without reloading, so this store survives (plan §5.10). The
 * screen changes first, so the old one never flashes as the new persona.
 */
export async function openAs(viewer: ViewerId, to: string, navigate: (to: string) => void | Promise<void>) {
  await navigate(to)
  useSession.getState().setViewer(viewer)
}
