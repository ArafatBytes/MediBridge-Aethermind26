import type { HealthRecord, Localized } from '../types'
import { bloodGroupFinding, creatinine, freeT4, haemoglobin, tsh } from './labs'
import { MEDICINES } from './medicines'

const HALDA: Localized = { bn: 'হালদা ডায়াগনস্টিক সেন্টার', en: 'Halda Diagnostic Centre' }
const CHATTOGRAM: Localized = { bn: 'চট্টগ্রাম', en: 'Chattogram' }
const CURRENT = [MEDICINES.thyrox50, MEDICINES.angilock50, MEDICINES.calboD]

/**
 * Nasima's records: the history Shahed carries to Chennai in a Bridge Pack (BP-01).
 * Invented, like every record here. The dates are fixed so the story reads the same on any day:
 * an underactive thyroid treated since 2024, then a nodule found in 2026 and an operation advised,
 * which is why the family wants a second opinion.
 */
export const NASIMA_RECORDS: HealthRecord[] = [
  {
    id: 'nasima-2024-05-lab',
    personId: 'nasima',
    type: 'lab',
    date: '2024-05-11',
    title: { bn: 'থাইরয়েড ও সাধারণ রক্ত পরীক্ষা', en: 'Thyroid and routine blood tests' },
    provider: HALDA,
    place: CHATTOGRAM,
    labValues: [tsh(9.8), freeT4(0.9), haemoglobin(12.1), creatinine(0.8)],
    findings: [bloodGroupFinding({ bn: 'B+ (বি পজিটিভ)', en: 'B+ (B positive)' })],
    summary: {
      bn: 'TSH ৯.৮: স্বাভাবিকের চেয়ে বেশি · ফ্রি টি৪: স্বাভাবিক · রক্তের গ্রুপ B+',
      en: 'TSH 9.8: above the normal range · Free T4: normal · Blood group B+',
    },
    ledTo: ['nasima-2024-05-rx'],
  },
  {
    id: 'nasima-2024-05-rx',
    personId: 'nasima',
    type: 'rx',
    date: '2024-05-18',
    title: { bn: 'থাইরয়েড আর রক্তচাপের চিকিৎসা শুরু', en: 'Treatment started for thyroid and blood pressure' },
    provider: { bn: 'ডা. শিরিন আজিজ · মেডিসিন বিশেষজ্ঞ', en: 'Dr Shirin Aziz · Medicine' },
    place: { bn: 'পাঁচলাইশ, চট্টগ্রাম', en: 'Panchlaish, Chattogram' },
    diagnosis: { bn: 'হাইপোথাইরয়েডিজম, উচ্চ রক্তচাপ', en: 'Hypothyroidism, high blood pressure' },
    medicines: CURRENT,
    summary: {
      bn: 'থাইরয়েড কম কাজ করছে বলে ধরা পড়ে · Thyrox 50, Angilock 50, Calbo-D',
      en: 'Underactive thyroid diagnosed · Thyrox 50, Angilock 50, Calbo-D',
    },
  },
  {
    id: 'nasima-2025-08-stay',
    personId: 'nasima',
    type: 'stay',
    date: '2025-08-09',
    title: { bn: 'হাসপাতালে ভর্তি: ডেঙ্গু জ্বর', en: 'Hospital stay: dengue fever' },
    provider: { bn: 'মেডিসিন ওয়ার্ড', en: 'Medicine ward' },
    place: { bn: 'চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল', en: 'Chattogram Medical College Hospital' },
    diagnosis: { bn: 'ডেঙ্গু জ্বর', en: 'Dengue fever' },
    stay: {
      days: 3,
      reason: { bn: 'ডেঙ্গু জ্বর; পুরোপুরি সুস্থ হয়ে বাড়ি ফেরেন', en: 'Dengue fever; went home fully recovered' },
    },
    summary: { bn: '৩ দিন ভর্তি · ডেঙ্গু জ্বর · পুরোপুরি সুস্থ', en: '3 days in hospital · dengue fever · full recovery' },
  },
  {
    id: 'nasima-2025-11-lab',
    personId: 'nasima',
    type: 'lab',
    date: '2025-11-15',
    title: { bn: 'থাইরয়েডের ফলো-আপ পরীক্ষা', en: 'Thyroid follow-up tests' },
    provider: HALDA,
    place: CHATTOGRAM,
    labValues: [tsh(2.6), freeT4(1.2), haemoglobin(12.4)],
    summary: {
      bn: 'TSH ২.৬: ওষুধ চলাকালে আবার স্বাভাবিক সীমায়',
      en: 'TSH 2.6: back in the normal range on treatment',
    },
  },
  {
    id: 'nasima-2026-09-lab',
    personId: 'nasima',
    type: 'lab',
    date: '2026-09-20',
    title: { bn: 'গলার আলট্রাসাউন্ড', en: 'Ultrasound of the neck' },
    provider: HALDA,
    place: CHATTOGRAM,
    findings: [
      {
        label: { bn: 'কেন করা হয়েছে', en: 'Reason for the test' },
        value: { bn: 'গলায় একটি ফোলা তিনি নিজেই টের পান।', en: 'A swelling in the neck, noticed by the patient.' },
      },
      {
        label: { bn: 'আলট্রাসাউন্ডের ফল', en: 'Ultrasound result' },
        value: {
          bn: 'থাইরয়েডের ডান পাশে ২.১ সেমি মাপের একটি নিরেট গোটা (নডিউল) দেখা গেছে।',
          en: 'One solid nodule, 2.1 cm across, in the right lobe of the thyroid.',
        },
      },
    ],
    summary: {
      bn: 'গলায় ফোলা টের পাওয়ার পর · থাইরয়েডের ডান পাশে ২.১ সেমি গোটা',
      en: 'After she noticed a swelling · a 2.1 cm nodule in the right lobe of the thyroid',
    },
    ledTo: ['nasima-2026-10-lab'],
  },
  {
    id: 'nasima-2026-10-lab',
    personId: 'nasima',
    type: 'lab',
    date: '2026-10-06',
    title: {
      bn: 'থাইরয়েডের গোটা থেকে সুই দিয়ে নমুনা পরীক্ষা (FNAC)',
      en: 'Fine-needle test of the thyroid nodule (FNAC)',
    },
    provider: HALDA,
    place: CHATTOGRAM,
    findings: [
      {
        label: { bn: 'FNAC-এর ফল', en: 'FNAC result' },
        value: {
          bn: 'গোটাটি কেটে বাদ দেওয়ার দরকার আছে কি না, এই পরীক্ষায় নিশ্চিত হওয়া যায়নি। নিশ্চিত হতে অপারেশন করে থাইরয়েডের অর্ধেক অংশ বাদ দেওয়ার পরামর্শ দেওয়া হয়েছে।',
          en: 'The test could not rule out a growth that needs removing. An operation to remove half of the thyroid was advised, to know for certain.',
        },
      },
    ],
    summary: {
      bn: 'সুই পরীক্ষায় নিশ্চিত হওয়া যায়নি · নিশ্চিত হতে অপারেশনের পরামর্শ',
      en: 'The needle test was not conclusive · an operation advised to know for certain',
    },
    ledTo: ['nasima-2026-10-rx'],
  },
  {
    // The visit after which the family decided to ask for a second opinion in Chennai.
    id: 'nasima-2026-10-rx',
    personId: 'nasima',
    type: 'rx',
    date: '2026-10-14',
    title: { bn: 'অপারেশনের পরামর্শ; এখনকার ওষুধ চলবে', en: 'Operation advised; current medicines continue' },
    provider: { bn: 'ডা. রেজাউল কবির · নাক-কান-গলা ও হেড-নেক সার্জন', en: 'Dr Rezaul Kabir · ENT and head-neck surgery' },
    place: CHATTOGRAM,
    diagnosis: {
      bn: 'থাইরয়েডের ডান পাশে গোটা, হাইপোথাইরয়েডিজম, উচ্চ রক্তচাপ',
      en: 'A nodule in the right lobe of the thyroid, hypothyroidism, high blood pressure',
    },
    medicines: CURRENT,
    summary: {
      bn: 'অপারেশন করে থাইরয়েডের অর্ধেক বাদ দেওয়ার পরামর্শ · Thyrox 50, Angilock 50, Calbo-D চলবে',
      en: 'Operation to remove half of the thyroid advised · Thyrox 50, Angilock 50 and Calbo-D continue',
    },
  },
]
