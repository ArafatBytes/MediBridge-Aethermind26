import { daysAgo, daysFromNow } from '@/lib/dates'
import type { Family, Person, VaccineDue } from '../types'

/** Ayra's age puts her second MR dose 10 days away, whenever the demo runs. */
export const AYRA_BIRTH_DATE = daysAgo(446)

/** The invented family from the proposal's personas (§5). Nobody here is real. */
export const PEOPLE: Record<string, Person> = {
  rima: {
    id: 'rima',
    name: { bn: 'রিমা আক্তার', en: 'Rima Akter' },
    shortName: { bn: 'রিমা', en: 'Rima' },
    forms: { possessive: { bn: 'রিমার', en: 'Rima’s' }, objective: { bn: 'রিমাকে', en: 'Rima' } },
    birthDate: '1992-05-14',
    sex: 'female',
    city: { bn: 'ঢাকা', en: 'Dhaka' },
    bloodGroup: 'O+',
    bloodGroupVerifiedBy: 'rima-2025-08-lab',
    allergies: [],
    conditions: [],
    hue: 172,
  },
  abba: {
    id: 'abba',
    name: { bn: 'আব্দুল করিম', en: 'Abdul Karim' },
    shortName: { bn: 'আব্বা', en: 'Abba' },
    forms: { possessive: { bn: 'আব্বার', en: 'Abba’s' }, objective: { bn: 'আব্বাকে', en: 'Abba' } },
    birthDate: '1958-03-02',
    sex: 'male',
    city: { bn: 'রংপুর', en: 'Rangpur' },
    bloodGroup: 'B+',
    bloodGroupVerifiedBy: 'abba-2023-06-lab',
    allergies: [{ bn: 'পেনিসিলিন', en: 'Penicillin' }],
    conditions: [
      { bn: 'টাইপ ২ ডায়াবেটিস', en: 'Type 2 diabetes' },
      { bn: 'উচ্চ রক্তচাপ', en: 'High blood pressure' },
      { bn: 'উচ্চ কোলেস্টেরল', en: 'High cholesterol' },
    ],
    hue: 205,
  },
  ayra: {
    id: 'ayra',
    name: { bn: 'আয়রা', en: 'Ayra' },
    shortName: { bn: 'আয়রা', en: 'Ayra' },
    forms: { possessive: { bn: 'আয়রার', en: 'Ayra’s' }, objective: { bn: 'আয়রাকে', en: 'Ayra' } },
    birthDate: AYRA_BIRTH_DATE,
    sex: 'female',
    city: { bn: 'ঢাকা', en: 'Dhaka' },
    bloodGroup: 'O+',
    allergies: [],
    conditions: [],
    hue: 32,
  },
}

/** Rima's account: herself plus two dependents she manages (FC-01, FC-06). */
export const FAMILY: Family = {
  accountHolderId: 'rima',
  members: [
    {
      personId: 'rima',
      role: 'self',
      access: 'manage',
      relation: { bn: 'আপনি', en: 'You' },
      bloodRelative: true,
      sharesConditions: true,
    },
    {
      personId: 'abba',
      role: 'dependent',
      access: 'manage',
      relation: { bn: 'বাবা', en: 'Father' },
      bloodRelative: true,
      sharesConditions: true,
    },
    {
      personId: 'ayra',
      role: 'dependent',
      access: 'manage',
      relation: { bn: 'মেয়ে', en: 'Daughter' },
      bloodRelative: true,
      sharesConditions: false,
    },
  ],
}

/** Next due vaccine from the national immunisation schedule (VX-01). */
export const VACCINES_DUE: VaccineDue[] = [
  {
    personId: 'ayra',
    name: { bn: 'এমআর ২য় ডোজ (হাম-রুবেলা)', en: 'MR dose 2 (measles–rubella)' },
    dueDate: daysFromNow(10),
  },
]
