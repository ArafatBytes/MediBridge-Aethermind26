import { addDays, toISODate } from '@/lib/dates'
import { parseISODate } from '@/lib/format'
import type { HealthRecord, LabValue, Localized } from '../types'
import { MEDICINES } from './medicines'
import { AYRA_BIRTH_DATE } from './people'

/* ---------- lab value builders (reference ranges are simulated) ---------- */

function hba1c(value: number): LabValue {
  return {
    id: 'hba1c',
    label: { bn: 'HbA1c', en: 'HbA1c' },
    value,
    unit: '%',
    reference: { bn: 'লক্ষ্য ৭%-এর নিচে', en: 'target below 7%' },
    flag: value >= 7 ? 'high' : 'normal',
    meaning: {
      bn: 'গত দুই-তিন মাসের গড় রক্তের শর্করা। ডায়াবেটিসে লক্ষ্য সাধারণত ৭%-এর নিচে।',
      en: 'Average blood sugar over the last two to three months. In diabetes the target is usually below 7%.',
    },
  }
}

function fastingSugar(value: number, diabetic: boolean): LabValue {
  const [low, high] = diabetic ? [4.4, 7.2] : [3.9, 6.1]
  return {
    id: 'fbs',
    label: { bn: 'খালি পেটে শর্করা', en: 'Fasting blood sugar' },
    value,
    unit: 'mmol/L',
    reference: diabetic
      ? { bn: 'ডায়াবেটিসে লক্ষ্য ৪.৪–৭.২', en: 'target 4.4–7.2 in diabetes' }
      : { bn: 'স্বাভাবিক ৩.৯–৬.১', en: 'normal 3.9–6.1' },
    flag: value > high ? 'high' : value < low ? 'low' : 'normal',
    meaning: {
      bn: 'সকালে কিছু খাওয়ার আগে রক্তে শর্করার মাত্রা।',
      en: 'Blood sugar in the morning, before eating anything.',
    },
  }
}

function creatinine(value: number): LabValue {
  return {
    id: 'creatinine',
    label: { bn: 'ক্রিয়েটিনিন', en: 'Creatinine' },
    value,
    unit: 'mg/dL',
    reference: { bn: 'স্বাভাবিক ০.৭–১.৩', en: 'normal 0.7–1.3' },
    flag: value > 1.3 ? 'high' : value < 0.7 ? 'low' : 'normal',
    meaning: { bn: 'কিডনি কতটা ভালো কাজ করছে, তার একটি মাপ।', en: 'A measure of how well the kidneys are working.' },
  }
}

function ldl(value: number): LabValue {
  return {
    id: 'ldl',
    label: { bn: 'এলডিএল কোলেস্টেরল', en: 'LDL cholesterol' },
    value,
    unit: 'mmol/L',
    reference: { bn: 'লক্ষ্য ২.৬-এর নিচে', en: 'target below 2.6' },
    flag: value >= 2.6 ? 'high' : 'normal',
    meaning: {
      bn: '"খারাপ" কোলেস্টেরল; বেশি হলে হার্টের ঝুঁকি বাড়ে।',
      en: 'The "bad" cholesterol; high levels raise the risk to the heart.',
    },
  }
}

function haemoglobin(value: number): LabValue {
  return {
    id: 'hb',
    label: { bn: 'হিমোগ্লোবিন', en: 'Haemoglobin' },
    value,
    unit: 'g/dL',
    reference: { bn: 'স্বাভাবিক ১২.০–১৫.৫', en: 'normal 12.0–15.5' },
    flag: value < 12 ? 'low' : value > 15.5 ? 'high' : 'normal',
    meaning: { bn: 'রক্ত কতটা অক্সিজেন বইতে পারে, তার মাপ।', en: 'How much oxygen the blood can carry.' },
  }
}

const bloodGroupFinding = (value: Localized) => ({ label: { bn: 'রক্তের গ্রুপ', en: 'Blood group' }, value })

const DR_MAHBUB: Localized = { bn: 'ডা. মাহবুব আলম · মেডিসিন বিশেষজ্ঞ', en: 'Dr Mahbub Alam · Medicine' }
const TEESTA: Localized = { bn: 'তিস্তা ডায়াগনস্টিক সেন্টার', en: 'Teesta Diagnostic Centre' }
const RANGPUR: Localized = { bn: 'রংপুর', en: 'Rangpur' }

/* ---------- Abdul Karim (Abba): the records behind Figure 1 ---------- */

const abba: HealthRecord[] = [
  {
    id: 'abba-2023-01-rx',
    personId: 'abba',
    type: 'rx',
    date: '2023-01-14',
    title: { bn: 'ডায়াবেটিস আর রক্তচাপের প্রথম চিকিৎসা', en: 'First treatment for diabetes and blood pressure' },
    provider: DR_MAHBUB,
    place: RANGPUR,
    diagnosis: { bn: 'টাইপ ২ ডায়াবেটিস, উচ্চ রক্তচাপ', en: 'Type 2 diabetes, high blood pressure' },
    medicines: [MEDICINES.comet500, MEDICINES.amdocal5],
    summary: {
      bn: 'টাইপ ২ ডায়াবেটিস ধরা পড়ে · Comet 500, Amdocal 5',
      en: 'Type 2 diabetes diagnosed · Comet 500, Amdocal 5',
    },
  },
  {
    id: 'abba-2023-06-lab',
    personId: 'abba',
    type: 'lab',
    date: '2023-06-10',
    title: { bn: 'রক্ত পরীক্ষা', en: 'Blood tests' },
    provider: TEESTA,
    place: RANGPUR,
    labValues: [hba1c(7.4), fastingSugar(8.1, true), creatinine(1.0)],
    findings: [bloodGroupFinding({ bn: 'B+ (বি পজিটিভ)', en: 'B+ (B positive)' })],
    summary: {
      bn: 'HbA1c ৭.৪%: লক্ষ্যমাত্রার চেয়ে বেশি · ক্রিয়েটিনিন: স্বাভাবিক · রক্তের গ্রুপ B+',
      en: 'HbA1c 7.4%: above the target range · Creatinine: normal · Blood group B+',
    },
  },
  {
    id: 'abba-2024-02-stay',
    personId: 'abba',
    type: 'stay',
    date: '2024-02-03',
    title: { bn: 'হাসপাতালে ভর্তি: বুকে সংক্রমণ', en: 'Hospital stay: chest infection' },
    provider: { bn: 'মেডিসিন ওয়ার্ড', en: 'Medicine ward' },
    place: { bn: 'রংপুর মেডিকেল কলেজ হাসপাতাল', en: 'Rangpur Medical College Hospital' },
    diagnosis: { bn: 'নিউমোনিয়া; রক্তের শর্করা অনেক বেশি', en: 'Pneumonia; very high blood sugar' },
    stay: {
      days: 5,
      reason: { bn: 'নিউমোনিয়া; রক্তের শর্করা অনেক বেশি ছিল', en: 'Pneumonia; blood sugar was very high' },
    },
    labValues: [hba1c(8.9)],
    summary: { bn: '৫ দিন ভর্তি · নিউমোনিয়া · HbA1c ৮.৯%', en: '5 days in hospital · pneumonia · HbA1c 8.9%' },
    ledTo: ['abba-2024-03-rx'],
  },
  {
    id: 'abba-2024-03-rx',
    personId: 'abba',
    type: 'rx',
    date: '2024-03-02',
    title: { bn: 'হাসপাতাল থেকে ফেরার পর ফলো-আপ', en: 'Follow-up after leaving hospital' },
    provider: DR_MAHBUB,
    place: RANGPUR,
    diagnosis: {
      bn: 'টাইপ ২ ডায়াবেটিস, উচ্চ রক্তচাপ, উচ্চ কোলেস্টেরল',
      en: 'Type 2 diabetes, high blood pressure, high cholesterol',
    },
    medicines: [MEDICINES.comet500, MEDICINES.amdocal5, MEDICINES.atova10],
    summary: {
      bn: 'Atova 10 যোগ হয় · Comet 500 আর Amdocal 5 চলবে',
      en: 'Atova 10 added · Comet 500 and Amdocal 5 continue',
    },
  },
  {
    id: 'abba-2024-11-vax',
    personId: 'abba',
    type: 'vax',
    date: '2024-11-18',
    title: { bn: 'ফ্লু-এর টিকা', en: 'Flu vaccine' },
    provider: { bn: 'টিকাদান কক্ষ', en: 'Vaccination room' },
    place: { bn: 'রংপুর সিটি ক্লিনিক', en: 'Rangpur City Clinic' },
    vaccines: [{ bn: 'ইনফ্লুয়েঞ্জা (বছরে একবার)', en: 'Influenza (once a year)' }],
    summary: { bn: 'বছরের ফ্লু-এর টিকা দেওয়া হয়েছে', en: 'Yearly flu vaccine given' },
  },
  {
    id: 'abba-2026-03-lab',
    personId: 'abba',
    type: 'lab',
    date: '2026-03-12',
    title: { bn: 'রক্ত পরীক্ষা', en: 'Blood tests' },
    provider: TEESTA,
    place: RANGPUR,
    labValues: [hba1c(8.1), fastingSugar(9.2, true), creatinine(1.0), ldl(2.4)],
    summary: {
      bn: 'HbA1c ৮.১%: লক্ষ্যমাত্রার চেয়ে বেশি · ক্রিয়েটিনিন: স্বাভাবিক',
      en: 'HbA1c 8.1%: above the target range · Creatinine: normal',
    },
    ledTo: ['abba-2026-04-rx'],
    scan: '/scans/lab-2026-03-12.svg',
  },
  {
    id: 'abba-2026-04-rx',
    personId: 'abba',
    type: 'rx',
    date: '2026-04-02',
    title: { bn: 'ডায়াবেটিসের ওষুধে পরিবর্তন', en: 'Diabetes medicines changed' },
    provider: { bn: 'ডা. ফারহানা ইসলাম · ডায়াবেটিস ও হরমোন বিশেষজ্ঞ', en: 'Dr Farhana Islam · Diabetes and hormones' },
    place: { bn: 'ডায়াবেটিক ও এন্ডোক্রাইন সেন্টার, রংপুর', en: 'Diabetic & Endocrine Centre, Rangpur' },
    diagnosis: {
      bn: 'টাইপ ২ ডায়াবেটিস (নিয়ন্ত্রণে নেই), উচ্চ রক্তচাপ, উচ্চ কোলেস্টেরল',
      en: 'Type 2 diabetes (not under control), high blood pressure, high cholesterol',
    },
    medicines: [MEDICINES.comet500, MEDICINES.comprid80, MEDICINES.seclo20, MEDICINES.amdocal5, MEDICINES.atova10],
    summary: {
      bn: 'Comprid 80 আর Seclo 20 যোগ · মোট ৫টি ওষুধ',
      en: 'Comprid 80 and Seclo 20 added · 5 medicines in all',
    },
    scan: '/scans/rx-2026-04-02.svg',
  },
]

/* ---------- Rima ---------- */

const rima: HealthRecord[] = [
  {
    id: 'rima-2025-08-lab',
    personId: 'rima',
    type: 'lab',
    date: '2025-08-20',
    title: { bn: 'সাধারণ রক্ত পরীক্ষা', en: 'Routine blood tests' },
    provider: { bn: 'ধানমন্ডি হেলথ ল্যাব', en: 'Dhanmondi Health Lab' },
    place: { bn: 'ঢাকা', en: 'Dhaka' },
    labValues: [haemoglobin(12.6), fastingSugar(5.2, false)],
    findings: [bloodGroupFinding({ bn: 'O+ (ও পজিটিভ)', en: 'O+ (O positive)' })],
    summary: {
      bn: 'হিমোগ্লোবিন আর শর্করা স্বাভাবিক · রক্তের গ্রুপ O+',
      en: 'Haemoglobin and sugar normal · Blood group O+',
    },
  },
  {
    id: 'rima-2025-10-vax',
    personId: 'rima',
    type: 'vax',
    date: '2025-10-12',
    title: { bn: 'ফ্লু-এর টিকা', en: 'Flu vaccine' },
    provider: { bn: 'টিকাদান কক্ষ', en: 'Vaccination room' },
    place: { bn: 'ঢাকা', en: 'Dhaka' },
    vaccines: [{ bn: 'ইনফ্লুয়েঞ্জা (বছরে একবার)', en: 'Influenza (once a year)' }],
    summary: { bn: 'বছরের ফ্লু-এর টিকা দেওয়া হয়েছে', en: 'Yearly flu vaccine given' },
  },
]

/* ---------- Ayra: Bangladesh EPI schedule, counted from her birth date ---------- */

const EPI_VISITS: { days: number; vaccines: Localized[] }[] = [
  { days: 0, vaccines: [{ bn: 'বিসিজি (যক্ষ্মা)', en: 'BCG (tuberculosis)' }] },
  {
    days: 42,
    vaccines: [
      { bn: 'পেন্টাভ্যালেন্ট ১ম ডোজ', en: 'Pentavalent dose 1' },
      { bn: 'পিসিভি ১ম ডোজ (নিউমোনিয়া)', en: 'PCV dose 1 (pneumonia)' },
      { bn: 'ওপিভি ১ম ডোজ (পোলিও)', en: 'OPV dose 1 (polio)' },
      { bn: 'আইপিভি ১ম ডোজ (পোলিও)', en: 'IPV dose 1 (polio)' },
    ],
  },
  {
    days: 70,
    vaccines: [
      { bn: 'পেন্টাভ্যালেন্ট ২য় ডোজ', en: 'Pentavalent dose 2' },
      { bn: 'পিসিভি ২য় ডোজ (নিউমোনিয়া)', en: 'PCV dose 2 (pneumonia)' },
      { bn: 'ওপিভি ২য় ডোজ (পোলিও)', en: 'OPV dose 2 (polio)' },
    ],
  },
  {
    days: 98,
    vaccines: [
      { bn: 'পেন্টাভ্যালেন্ট ৩য় ডোজ', en: 'Pentavalent dose 3' },
      { bn: 'ওপিভি ৩য় ডোজ (পোলিও)', en: 'OPV dose 3 (polio)' },
      { bn: 'আইপিভি ২য় ডোজ (পোলিও)', en: 'IPV dose 2 (polio)' },
    ],
  },
  { days: 126, vaccines: [{ bn: 'পিসিভি ৩য় ডোজ (নিউমোনিয়া)', en: 'PCV dose 3 (pneumonia)' }] },
  { days: 274, vaccines: [{ bn: 'এমআর ১ম ডোজ (হাম-রুবেলা)', en: 'MR dose 1 (measles–rubella)' }] },
]

const ayraBirth = parseISODate(AYRA_BIRTH_DATE)

const ayra: HealthRecord[] = EPI_VISITS.map(({ days, vaccines }, index) => ({
  id: `ayra-vax-${index + 1}`,
  personId: 'ayra',
  type: 'vax' as const,
  date: toISODate(addDays(ayraBirth, days)),
  title: days === 0 ? { bn: 'জন্মের পরের টিকা', en: 'Vaccine at birth' } : { bn: 'ইপিআই টিকা', en: 'EPI vaccines' },
  provider: { bn: 'ইপিআই টিকাদান কেন্দ্র', en: 'EPI vaccination centre' },
  place: { bn: 'মোহাম্মদপুর, ঢাকা', en: 'Mohammadpur, Dhaka' },
  vaccines,
  summary: {
    bn: vaccines.map((v) => v.bn).join(' · '),
    en: vaccines.map((v) => v.en).join(' · '),
  },
}))

export const RECORDS: HealthRecord[] = [...abba, ...rima, ...ayra]
