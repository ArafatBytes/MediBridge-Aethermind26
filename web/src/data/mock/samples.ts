import { daysAgo } from '@/lib/dates'
import type { HealthRecord, Localized } from '../types'
import { creatinine, fastingSugar, hba1c, ldl } from './labs'

/** A box on the drawn paper, in the scan's own units (600 wide), like the boxes a text reader returns. */
export interface PaperRegion {
  x: number
  y: number
  w: number
  h: number
}

/**
 * A built-in sample paper for the Add-record screen (TL-02, TL-03). Round 1
 * has no document-reading code, so these are the only papers it can "read":
 * the record below is what the build-phase pipeline would produce from the
 * drawing registered under `record.scan`.
 */
export interface SampleDocument {
  record: HealthRecord
  /** What the paper is, in everyday words. */
  kind: Localized
  /** The existing record this one follows from, linked with a dashed arc (TL-08, PL-06). */
  ledFrom?: string
  /** Height of the drawn paper; every paper is 600 wide. */
  paperHeight: number
  /** Where each field is printed: `patient`, `date`, `centre`, then `lab:<id>` or `vaccine`. */
  regions: Record<string, PaperRegion>
  /** Why the reader was unsure of the date, so the person is asked to check it (plan §5.8). */
  unsureDate: Localized
}

/** The follow-up test Dr Farhana asked for on the 2 April 2026 prescription. */
const followUpLab: SampleDocument = {
  record: {
    id: 'abba-followup-lab',
    personId: 'abba',
    type: 'lab',
    date: daysAgo(3),
    title: { bn: 'ফলো-আপ রক্ত পরীক্ষা', en: 'Follow-up blood tests' },
    provider: { bn: 'তিস্তা ডায়াগনস্টিক সেন্টার', en: 'Teesta Diagnostic Centre' },
    place: { bn: 'রংপুর', en: 'Rangpur' },
    labValues: [hba1c(7.6), fastingSugar(6.8, true), creatinine(1.1), ldl(2.2)],
    summary: {
      bn: 'HbA1c ৭.৬%: আগের চেয়ে কম, তবু লক্ষ্যমাত্রার চেয়ে বেশি · বাকি সব স্বাভাবিক',
      en: 'HbA1c 7.6%: lower than before, still above the target · the rest normal',
    },
    scan: 'lab-followup',
  },
  kind: { bn: 'ছাপা ল্যাব রিপোর্ট', en: 'Printed lab report' },
  ledFrom: 'abba-2026-04-rx',
  paperHeight: 820,
  regions: {
    centre: { x: 30, y: 30, w: 540, h: 66 },
    patient: { x: 30, y: 160, w: 200, h: 24 },
    date: { x: 324, y: 184, w: 180, h: 24 },
    // One box per printed row of the results table, in the order of `labValues`.
    ...Object.fromEntries(
      ['hba1c', 'fbs', 'creatinine', 'ldl'].map((id, i) => [`lab:${id}`, { x: 30, y: 306 + i * 46, w: 540, h: 30 }]),
    ),
  },
  unsureDate: {
    bn: 'এখানে ছাপা একটু হালকা, তাই তারিখটি পুরোপুরি নিশ্চিত হওয়া যায়নি।',
    en: 'The print is a little faint here, so the date could not be read with full confidence.',
  },
}

/** This year's flu vaccine, in the style of Abba's 2024 record. */
const fluCard: SampleDocument = {
  record: {
    id: 'abba-flu-2026',
    personId: 'abba',
    type: 'vax',
    date: daysAgo(12),
    title: { bn: 'ফ্লু-এর টিকা', en: 'Flu vaccine' },
    provider: { bn: 'টিকাদান কক্ষ', en: 'Vaccination room' },
    place: { bn: 'রংপুর সিটি ক্লিনিক', en: 'Rangpur City Clinic' },
    vaccines: [{ bn: 'ইনফ্লুয়েঞ্জা (বছরে একবার)', en: 'Influenza (once a year)' }],
    summary: { bn: 'বছরের ফ্লু-এর টিকা দেওয়া হয়েছে', en: 'Yearly flu vaccine given' },
    scan: 'vax-card',
  },
  kind: { bn: 'টিকার কার্ড', en: 'Vaccination card' },
  paperHeight: 400,
  regions: {
    centre: { x: 82, y: 16, w: 290, h: 52 },
    patient: { x: 30, y: 97, w: 190, h: 24 },
    vaccine: { x: 30, y: 206, w: 230, h: 48 },
    date: { x: 288, y: 208, w: 140, h: 34 },
  },
  unsureDate: {
    bn: 'তারিখটি হাতে লেখা, তাই পুরোপুরি নিশ্চিত হওয়া যায়নি।',
    en: 'The date is handwritten, so it could not be read with full confidence.',
  },
}

export const SAMPLES: SampleDocument[] = [followUpLab, fluCard]
