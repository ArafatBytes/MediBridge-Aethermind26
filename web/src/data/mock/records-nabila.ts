import { daysAgo } from '@/lib/dates'
import type { HealthRecord, Localized } from '../types'
import { bloodGroupFinding, haemoglobin } from './labs'

const RMCH: Localized = { bn: 'রংপুর মেডিকেল কলেজ হাসপাতাল', en: 'Rangpur Medical College Hospital' }
const BLOOD_BANK: Localized = { bn: 'ব্লাড ব্যাংক', en: 'Blood bank' }
const CAMPUS: Localized = { bn: 'বিশ্ববিদ্যালয় ক্যাম্পাস, রংপুর', en: 'University campus, Rangpur' }
const CLUB_CAMP: Localized = { bn: 'বিশ্ববিদ্যালয় রক্তদান ক্লাবের ক্যাম্প', en: 'University blood club camp' }

/*
 * Her donations, oldest first. The dates are relative and always more than 120
 * days apart, so they agree with her donor entry on any demo day: six
 * donations, the last one 152 days ago (BB-08, BB-09).
 */
const DONATIONS: { days: number; nth: Localized; atCamp: boolean }[] = [
  { days: 866, nth: { bn: '১ম', en: '1st' }, atCamp: true },
  { days: 720, nth: { bn: '২য়', en: '2nd' }, atCamp: false },
  { days: 577, nth: { bn: '৩য়', en: '3rd' }, atCamp: true },
  { days: 431, nth: { bn: '৪র্থ', en: '4th' }, atCamp: false },
  { days: 290, nth: { bn: '৫ম', en: '5th' }, atCamp: true },
  { days: 152, nth: { bn: '৬ষ্ঠ', en: '6th' }, atCamp: false },
]

/** Nabila's records: the lab report that verified her blood group, and her donations (BB-02, BB-08). */
export const NABILA_RECORDS: HealthRecord[] = [
  {
    id: 'nabila-2025-02-lab',
    personId: 'nabila',
    type: 'lab',
    date: '2025-02-11',
    title: { bn: 'সাধারণ রক্ত পরীক্ষা', en: 'Routine blood tests' },
    provider: { bn: 'তিস্তা ডায়াগনস্টিক সেন্টার', en: 'Teesta Diagnostic Centre' },
    place: { bn: 'রংপুর', en: 'Rangpur' },
    labValues: [haemoglobin(13.1)],
    findings: [bloodGroupFinding({ bn: 'O+ (ও পজিটিভ)', en: 'O+ (O positive)' })],
    summary: { bn: 'হিমোগ্লোবিন স্বাভাবিক · রক্তের গ্রুপ O+', en: 'Haemoglobin normal · Blood group O+' },
  },
  // A donation is a triangle on the timeline, like a vaccine (Figure 1); it has no `vaccines` list.
  ...DONATIONS.map(({ days, nth, atCamp }, index): HealthRecord => {
    const where = atCamp ? CLUB_CAMP : { bn: `${RMCH.bn}, ${BLOOD_BANK.bn}`, en: `${RMCH.en}, ${BLOOD_BANK.en}` }
    return {
      id: `nabila-donation-${index + 1}`,
      personId: 'nabila',
      type: 'vax',
      date: daysAgo(days),
      title: { bn: 'রক্তদান', en: 'Blood donation' },
      provider: atCamp ? CLUB_CAMP : BLOOD_BANK,
      place: atCamp ? CAMPUS : RMCH,
      findings: [
        { label: { bn: 'দেওয়া রক্ত', en: 'Blood given' }, value: { bn: '১ ব্যাগ', en: '1 bag' } },
        { label: { bn: 'কততম রক্তদান', en: 'Donation number' }, value: nth },
      ],
      summary: { bn: `${nth.bn} রক্তদান · ১ ব্যাগ · ${where.bn}`, en: `${nth.en} donation · 1 bag · ${where.en}` },
    }
  }),
]
