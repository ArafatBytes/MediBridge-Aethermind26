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
  // The proposal's other two personas (§5), for the persona switcher (plan §5.10).
  nabila: {
    id: 'nabila',
    name: { bn: 'নাবিলা রহমান', en: 'Nabila Rahman' },
    shortName: { bn: 'নাবিলা', en: 'Nabila' },
    forms: { possessive: { bn: 'নাবিলার', en: 'Nabila’s' }, objective: { bn: 'নাবিলাকে', en: 'Nabila' } },
    birthDate: '2005-07-19',
    sex: 'female',
    city: { bn: 'রংপুর', en: 'Rangpur' },
    bloodGroup: 'O+',
    bloodGroupVerifiedBy: 'nabila-2025-02-lab',
    allergies: [],
    conditions: [],
    hue: 330,
  },
  shahed: {
    id: 'shahed',
    name: { bn: 'শাহেদ হোসেন', en: 'Shahed Hossain' },
    shortName: { bn: 'শাহেদ', en: 'Shahed' },
    forms: { possessive: { bn: 'শাহেদের', en: 'Shahed’s' }, objective: { bn: 'শাহেদকে', en: 'Shahed' } },
    birthDate: '1981-04-22',
    sex: 'male',
    city: { bn: 'চট্টগ্রাম', en: 'Chattogram' },
    bloodGroup: 'A+',
    allergies: [],
    conditions: [],
    hue: 258,
  },
  nasima: {
    id: 'nasima',
    name: { bn: 'নাসিমা বেগম', en: 'Nasima Begum' },
    shortName: { bn: 'নাসিমা', en: 'Nasima' },
    forms: { possessive: { bn: 'নাসিমার', en: 'Nasima’s' }, objective: { bn: 'নাসিমাকে', en: 'Nasima' } },
    birthDate: '1985-09-10',
    sex: 'female',
    city: { bn: 'চট্টগ্রাম', en: 'Chattogram' },
    bloodGroup: 'B+',
    bloodGroupVerifiedBy: 'nasima-2024-05-lab',
    allergies: [{ bn: 'সালফা জাতীয় ওষুধ', en: 'Sulfa medicines' }],
    conditions: [
      { bn: 'হাইপোথাইরয়েডিজম (থাইরয়েড কম কাজ করে)', en: 'Hypothyroidism (underactive thyroid)' },
      { bn: 'উচ্চ রক্তচাপ', en: 'High blood pressure' },
    ],
    hue: 14,
  },
}

/** Rima's account: herself plus two dependents she manages (FC-01, FC-06). */
export const FAMILY: Family = {
  accountHolderId: 'rima',
  focusPersonId: 'abba',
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

const SELF = { role: 'self', access: 'manage', relation: { bn: 'আপনি', en: 'You' }, bloodRelative: true } as const

/** What each persona sees as "my family", keyed by who is signed in (plan §5.10). */
export const FAMILIES: Record<string, Family> = {
  rima: FAMILY,
  // Abba uses his own phone (SUP-04); Rima looks after his medicines from Dhaka.
  abba: {
    accountHolderId: 'abba',
    focusPersonId: 'abba',
    members: [{ personId: 'abba', ...SELF, sharesConditions: true }],
    carers: [{ personId: 'rima', relation: { bn: 'মেয়ে', en: 'Daughter' } }],
  },
  nabila: {
    accountHolderId: 'nabila',
    focusPersonId: 'nabila',
    members: [{ personId: 'nabila', ...SELF, sharesConditions: false }],
  },
  // A spouse is not a blood relative, so hereditary reminders never follow this link (SUP-03).
  shahed: {
    accountHolderId: 'shahed',
    focusPersonId: 'nasima',
    members: [
      { personId: 'shahed', ...SELF, sharesConditions: false },
      {
        personId: 'nasima',
        role: 'linked',
        access: 'manage',
        relation: { bn: 'স্ত্রী', en: 'Wife' },
        bloodRelative: false,
        sharesConditions: false,
      },
    ],
  },
}

/** Next due vaccine from the national immunisation schedule (VX-01). */
export const VACCINES_DUE: VaccineDue[] = [
  {
    personId: 'ayra',
    name: { bn: 'এমআর ২য় ডোজ (হাম-রুবেলা)', en: 'MR dose 2 (measles–rubella)' },
    dueDate: daysFromNow(10),
  },
]
