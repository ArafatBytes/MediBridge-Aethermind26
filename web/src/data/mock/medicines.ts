import type { Localized, Medicine } from '../types'

const tablet: Localized = { bn: 'ট্যাবলেট', en: 'Tablet' }
const capsule: Localized = { bn: 'ক্যাপসুল', en: 'Capsule' }

/**
 * Bangladeshi brands as printed on the box, mapped to generic name and
 * strength. In the prototype the "registry verified" mark is simulated; the
 * build phase checks every brand against the DGDA registry (PL-03).
 */
export const MEDICINES = {
  comet500: {
    id: 'comet500',
    brand: 'Comet 500',
    generic: 'Metformin',
    strength: '500 mg',
    form: tablet,
    pattern: '1+0+1',
    food: 'after',
    purpose: { bn: 'ডায়াবেটিসে রক্তের শর্করা কমায়।', en: 'Lowers blood sugar in diabetes.' },
    manufacturer: 'Square Pharmaceuticals',
    registryVerified: true,
  },
  comprid80: {
    id: 'comprid80',
    brand: 'Comprid 80',
    generic: 'Gliclazide',
    strength: '80 mg',
    form: tablet,
    pattern: '1+0+0',
    food: 'before',
    purpose: {
      bn: 'শরীরকে বেশি ইনসুলিন তৈরিতে সাহায্য করে, তাতে রক্তের শর্করা কমে।',
      en: 'Helps the body release more insulin, which lowers blood sugar.',
    },
    manufacturer: 'Square Pharmaceuticals',
    registryVerified: true,
  },
  seclo20: {
    id: 'seclo20',
    brand: 'Seclo 20',
    generic: 'Omeprazole',
    strength: '20 mg',
    form: capsule,
    pattern: '1+0+0',
    food: 'before',
    purpose: {
      bn: 'পাকস্থলীর অ্যাসিড কমায়; গ্যাস্ট্রিক আর বুকজ্বালা থেকে রক্ষা করে।',
      en: 'Reduces stomach acid and protects against gastric pain and heartburn.',
    },
    manufacturer: 'Square Pharmaceuticals',
    registryVerified: true,
  },
  amdocal5: {
    id: 'amdocal5',
    brand: 'Amdocal 5',
    generic: 'Amlodipine',
    strength: '5 mg',
    form: tablet,
    pattern: '1+0+0',
    food: 'any',
    purpose: { bn: 'উচ্চ রক্তচাপ কমায়।', en: 'Lowers high blood pressure.' },
    manufacturer: 'Beximco Pharmaceuticals',
    registryVerified: true,
  },
  atova10: {
    id: 'atova10',
    brand: 'Atova 10',
    generic: 'Atorvastatin',
    strength: '10 mg',
    form: tablet,
    pattern: '0+0+1',
    food: 'any',
    purpose: {
      bn: 'রক্তের কোলেস্টেরল কমায়, হার্ট ভালো রাখতে সাহায্য করে।',
      en: 'Lowers cholesterol and helps protect the heart.',
    },
    manufacturer: 'Beximco Pharmaceuticals',
    registryVerified: true,
  },
  // Nasima's medicines (Shahed's family). "Napa 500, only when needed" is left out on purpose: a
  // pattern must be doses per part of day ("1+0+1") for the picture schedule and the explainer to read true.
  thyrox50: {
    id: 'thyrox50',
    brand: 'Thyrox 50',
    generic: 'Levothyroxine',
    strength: '50 mcg',
    form: tablet,
    pattern: '1+0+0',
    food: 'before',
    purpose: {
      bn: 'থাইরয়েড হরমোনের ঘাটতি পূরণ করে।',
      en: 'Replaces the thyroid hormone the body is not making enough of.',
    },
    manufacturer: 'Renata Limited',
    registryVerified: true,
  },
  angilock50: {
    id: 'angilock50',
    brand: 'Angilock 50',
    generic: 'Losartan potassium',
    strength: '50 mg',
    form: tablet,
    pattern: '1+0+0',
    food: 'any',
    purpose: { bn: 'উচ্চ রক্তচাপ কমায়।', en: 'Lowers high blood pressure.' },
    manufacturer: 'Square Pharmaceuticals',
    registryVerified: true,
  },
  calboD: {
    id: 'calboD',
    brand: 'Calbo-D',
    generic: 'Calcium + vitamin D3',
    strength: '500 mg + 200 IU',
    form: tablet,
    pattern: '0+0+1',
    food: 'after',
    purpose: {
      bn: 'ক্যালসিয়াম আর ভিটামিন ডি জোগায়, হাড় মজবুত রাখতে সাহায্য করে।',
      en: 'Gives calcium and vitamin D, which help keep bones strong.',
    },
    manufacturer: 'Square Pharmaceuticals',
    registryVerified: true,
  },
} satisfies Record<string, Medicine>
