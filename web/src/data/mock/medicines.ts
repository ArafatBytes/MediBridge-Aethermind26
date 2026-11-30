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
} satisfies Record<string, Medicine>
