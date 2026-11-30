import { DONORS, HOSPITALS } from './mock/blood'
import { buildDoseEvents, DOSE_SLOTS } from './mock/doses'
import { FAMILY, PEOPLE, VACCINES_DUE } from './mock/people'
import { RECORDS } from './mock/records'
import type {
  DoseEvent,
  DoseSlot,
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
}

// A short, realistic delay so loading skeletons are designed, not forgotten.
const wait = () => new Promise((resolve) => setTimeout(resolve, 120 + Math.random() * 160))
const byDate = (a: HealthRecord, b: HealthRecord) => a.date.localeCompare(b.date)

export const mockSource: DataSource = {
  async getFamily() {
    await wait()
    return FAMILY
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
    return RECORDS.filter((r) => r.personId === personId).sort(byDate)
  },
  async getRecord(id) {
    await wait()
    return RECORDS.find((r) => r.id === id) ?? null
  },
  async getDoseSlots(personId) {
    await wait()
    return DOSE_SLOTS[personId] ?? []
  },
  async getDoseEvents(personId) {
    await wait()
    return buildDoseEvents(personId)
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
}

export const dataSource: DataSource = mockSource
