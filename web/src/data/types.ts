/**
 * Data shapes for the prototype. They mirror the FHIR-style record format the
 * build phase will use (plan §4), so swapping the mock source for Supabase on
 * 11 Dec does not change any screen.
 */

export type Lang = 'bn' | 'en'

/** Text in both languages; Bangla first. */
export interface Localized {
  bn: string
  en: string
}

export type RecordType = 'rx' | 'lab' | 'stay' | 'vax' | 'visit'
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-'
export type DoseSlotId = 'morning' | 'noon' | 'night'
export type FoodTiming = 'before' | 'after' | 'any'

export interface Person {
  id: string
  name: Localized
  /** Short name used across the app, e.g. "Abba". */
  shortName: Localized
  /** Grammatical forms for natural Bangla: "আব্বার" (Abba's), "আব্বাকে" (to Abba). */
  forms: { possessive: Localized; objective: Localized }
  birthDate: string
  sex: 'female' | 'male'
  city: Localized
  bloodGroup: BloodGroup
  /** Confirmed by an uploaded lab report (BB-02). */
  bloodGroupVerifiedBy?: string
  allergies: Localized[]
  conditions: Localized[]
  /** Avatar tint, a hue in degrees. */
  hue: number
}

export interface FamilyLink {
  personId: string
  role: 'self' | 'dependent' | 'linked'
  /** Each family link is "can view" or "can manage" (FC-06). */
  access: 'manage' | 'view'
  relation: Localized
  /** Hereditary rules only follow blood relatives (SUP-03). */
  bloodRelative: boolean
  /** The relative switched sharing on for family reminders (HR-03). */
  sharesConditions: boolean
}

export interface Family {
  accountHolderId: string
  members: FamilyLink[]
  /** Whose timeline opens first for this account. */
  focusPersonId: string
  /** People who look after the account holder, e.g. Rima for Abba (SUP-04). */
  carers?: { personId: string; relation: Localized }[]
}

export interface Medicine {
  id: string
  /** Exactly as printed on the box, e.g. "Seclo 20". */
  brand: string
  generic: string
  strength: string
  form: Localized
  /** Dose pattern as written on the prescription, e.g. "1+0+1". */
  pattern: string
  food: FoodTiming
  /** Course length in days; undefined means continue until told otherwise. */
  courseDays?: number
  /** What the medicine is for, in plain words (EX-01). */
  purpose: Localized
  manufacturer: string
  /** Brand → generic → strength matched in the drug registry (TL-11). Simulated in the prototype. */
  registryVerified: boolean
}

export interface LabValue {
  id: string
  label: Localized
  value: number
  unit: string
  /** Display range, e.g. "below 7%" */
  reference: Localized
  flag: 'high' | 'low' | 'normal'
  /** What this value means, in plain words (EX-01). */
  meaning: Localized
}

export interface HealthRecord {
  id: string
  personId: string
  type: RecordType
  date: string
  title: Localized
  provider: Localized
  place: Localized
  diagnosis?: Localized
  medicines?: Medicine[]
  labValues?: LabValue[]
  /** Text value results, e.g. blood group. */
  findings?: { label: Localized; value: Localized }[]
  stay?: { days: number; reason: Localized }
  vaccines?: Localized[]
  /** The hover summary (TL-09). */
  summary: Localized
  /** Records this one led to, drawn as dashed arcs (TL-08). */
  ledTo?: string[]
  /** Id of the original scan, shown beside the structured details (TL-10). */
  scan?: string
}

export interface DoseSlot {
  id: DoseSlotId
  /** Local time, "HH:MM" */
  time: string
  medicineIds: string[]
}

export interface DoseEvent {
  personId: string
  date: string
  slot: DoseSlotId
  status: 'taken' | 'missed' | 'due' | 'upcoming'
  /** When it was ticked, "HH:MM" */
  takenAt?: string
}

export interface VaccineDue {
  personId: string
  name: Localized
  dueDate: string
}

export interface Donor {
  id: string
  name: Localized
  age: number
  sex: 'female' | 'male'
  bloodGroup: BloodGroup
  /** Blood group confirmed by a lab report (BB-02). */
  verified: boolean
  lastDonation: string
  donations: number
  distanceKm: number
  area: Localized
  affiliation?: Localized
  /** Reliability: answered requests out of requests received. */
  responded: number
  requests: number
  screening: { id: 'fever' | 'tattoo' | 'weight' | 'infection' | 'medicine'; ok: boolean }[]
  screenedOn: string
  /** What the donor chose to show on their provenance card (BB-07). */
  shares: ('group' | 'lastDonation' | 'count' | 'screening')[]
}

export interface Hospital {
  id: string
  name: Localized
  area: Localized
}
