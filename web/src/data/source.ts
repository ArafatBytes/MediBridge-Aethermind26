import { DONORS, HOSPITALS } from './mock/blood'
import { buildDoseEvents, DOSE_SLOTS } from './mock/doses'
import { FAMILIES, FAMILY, PEOPLE, VACCINES_DUE } from './mock/people'
import { RECORDS } from './mock/records'
import { doseKey, useSession } from './session'
import type {
  DoseEvent,
  DoseSlot,
  DoseSlotId,
  Donor,
  Family,
  HealthRecord,
  Hospital,
  Person,
  VaccineDue,
} from './types'

/**
 * Everything a screen can ask for. Round 1 uses the in-browser mock below;
 * from 11 Dec a Supabase implementation replaces it behind the same contract.
 * Missing items resolve to `null` (TanStack Query does not allow `undefined`).
 */
export interface DataSource {
  /** The family of whoever is signed in. */
  getFamily(): Promise<Family>
  getPeople(): Promise<Person[]>
  getPerson(id: string): Promise<Person | null>
  getRecords(personId: string): Promise<HealthRecord[]>
  getRecord(id: string): Promise<HealthRecord | null>
  getDoseSlots(personId: string): Promise<DoseSlot[]>
  getDoseEvents(personId: string): Promise<DoseEvent[]>
  getVaccinesDue(personId: string): Promise<VaccineDue[]>
  getDonors(): Promise<Donor[]>
  getHospitals(): Promise<Hospital[]>
  /** Adds a record. `ledFrom` links an existing record to it, drawn as a dashed arc (TL-08). */
  addRecord(record: HealthRecord, ledFrom?: string): Promise<void>
  removeRecord(id: string): Promise<void>
  /** Ticks a dose as taken at `takenAt`, "HH:MM" (MED-04). */
  tickDose(personId: string, date: string, slot: DoseSlotId, takenAt: string): Promise<void>
  untickDose(personId: string, date: string, slot: DoseSlotId): Promise<void>
}

// A short, realistic delay so loading skeletons are designed, not forgotten.
const wait = () => new Promise((resolve) => setTimeout(resolve, 120 + Math.random() * 160))
const byDate = (a: HealthRecord, b: HealthRecord) => a.date.localeCompare(b.date)

/** The seed records plus the ones added in this visit, with their extra links. */
function allRecords(): HealthRecord[] {
  const { addedRecords, addedLinks } = useSession.getState()
  return [...RECORDS, ...addedRecords].map((r) =>
    addedLinks[r.id]?.length ? { ...r, ledTo: [...(r.ledTo ?? []), ...addedLinks[r.id]] } : r,
  )
}

export const mockSource: DataSource = {
  async getFamily() {
    await wait()
    return FAMILIES[useSession.getState().viewerId] ?? FAMILY
  },
  async getPeople() {
    await wait()
    return Object.values(PEOPLE)
  },
  async getPerson(id) {
    await wait()
    return PEOPLE[id] ?? null
  },
  async getRecords(personId) {
    await wait()
    return allRecords()
      .filter((r) => r.personId === personId)
      .sort(byDate)
  },
  async getRecord(id) {
    await wait()
    return allRecords().find((r) => r.id === id) ?? null
  },
  async getDoseSlots(personId) {
    await wait()
    return DOSE_SLOTS[personId] ?? []
  },
  async getDoseEvents(personId) {
    await wait()
    const { doseTicks } = useSession.getState()
    return buildDoseEvents(personId).map((e): DoseEvent => {
      const takenAt = doseTicks[doseKey(e.personId, e.date, e.slot)]
      return takenAt ? { ...e, status: 'taken', takenAt } : e
    })
  },
  async getVaccinesDue(personId) {
    await wait()
    return VACCINES_DUE.filter((v) => v.personId === personId)
  },
  async getDonors() {
    await wait()
    return DONORS
  },
  async getHospitals() {
    await wait()
    return HOSPITALS
  },
  async addRecord(record, ledFrom) {
    useSession.getState().addRecord(record, ledFrom)
  },
  async removeRecord(id) {
    useSession.getState().removeRecord(id)
  },
  async tickDose(personId, date, slot, takenAt) {
    useSession.getState().tickDose(personId, date, slot, takenAt)
  },
  async untickDose(personId, date, slot) {
    useSession.getState().untickDose(personId, date, slot)
  },
}

export const dataSource: DataSource = mockSource
