import type { LabValue, Localized } from '../types'

/*
 * Lab value builders shared by every mock record. The reference ranges are
 * simulated starter values, to be reviewed by the physician adviser (PL-04).
 */

export function hba1c(value: number): LabValue {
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

export function fastingSugar(value: number, diabetic: boolean): LabValue {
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

export function creatinine(value: number): LabValue {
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

export function ldl(value: number): LabValue {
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

export function haemoglobin(value: number): LabValue {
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

export function tsh(value: number): LabValue {
  return {
    id: 'tsh',
    label: { bn: 'টিএসএইচ (TSH)', en: 'TSH' },
    value,
    unit: 'mIU/L',
    reference: { bn: 'স্বাভাবিক ০.৪–৪.০', en: 'normal 0.4–4.0' },
    flag: value > 4 ? 'high' : value < 0.4 ? 'low' : 'normal',
    meaning: {
      bn: 'থাইরয়েড গ্রন্থিকে কাজ করতে বলে যে হরমোন। থাইরয়েড কম কাজ করলে এটি বেড়ে যায়।',
      en: 'The hormone that tells the thyroid gland to work. It rises when the thyroid is underactive.',
    },
  }
}

export function freeT4(value: number): LabValue {
  return {
    id: 'ft4',
    label: { bn: 'ফ্রি টি৪ (FT4)', en: 'Free T4' },
    value,
    unit: 'ng/dL',
    reference: { bn: 'স্বাভাবিক ০.৮–১.৮', en: 'normal 0.8–1.8' },
    flag: value > 1.8 ? 'high' : value < 0.8 ? 'low' : 'normal',
    meaning: {
      bn: 'থাইরয়েড গ্রন্থির তৈরি মূল হরমোন, রক্তে যতটা আছে তার মাপ।',
      en: 'The main hormone made by the thyroid gland, as measured in the blood.',
    },
  }
}

export const bloodGroupFinding = (value: Localized) => ({ label: { bn: 'রক্তের গ্রুপ', en: 'Blood group' }, value })
