import type { HealthRecord, LabValue, Localized, Medicine, Person } from '@/data/types'
import { formatDate, formatNumber, localizeDigits } from '@/lib/format'
import { parsePattern } from '@/features/records/recordText'

/*
 * Screen 2 · The plain-language explainer (EX-01–06).
 *
 * Every sentence is built from the record's structured facts and lists the
 * facts it uses (EX-05). In this prototype the wording comes from fixed
 * templates; in the build phase a language model rewrites it under the same
 * rule: cite a fact or say nothing.
 */

type Lang = 'bn' | 'en'

export interface ExplainFact {
  id: string
  label: Localized
}

export interface ExplainSentence {
  id: string
  text: Localized
  /** Ids of the facts this sentence is written from. */
  facts: string[]
}

export interface ExplainMedicine {
  medicine: Medicine
  sentences: ExplainSentence[]
}

export interface ExplainResult {
  value: LabValue
  sentences: ExplainSentence[]
}

export interface Explanation {
  summary: ExplainSentence[]
  medicines: ExplainMedicine[]
  results: ExplainResult[]
  next: ExplainSentence[]
  questions: { id: string; text: Localized }[]
  /** In order of first use, so citations number 1, 2, 3… down the page. */
  facts: ExplainFact[]
}

const both = (f: (lang: Lang) => string): Localized => ({ bn: f('bn'), en: f('en') })
const date = (iso: string, lang: Lang) => formatDate(iso, lang, { day: 'numeric', month: 'long', year: 'numeric' })
const num = (value: number, lang: Lang) => formatNumber(value, lang, { maximumFractionDigits: 2 })
/** Lab values keep their decimal (creatinine 1.0, not 1), and % sits tight to the number. */
export const labNumber = (value: number, lang: Lang) => formatNumber(value, lang, { minimumFractionDigits: 1, maximumFractionDigits: 2 })
const withUnit = (v: LabValue, lang: Lang) => (v.unit === '%' ? `${labNumber(v.value, lang)}%` : `${labNumber(v.value, lang)} ${v.unit}`)
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const doctor = (record: HealthRecord, lang: Lang) => record.provider[lang].split('·')[0].trim()

const TYPE: Record<HealthRecord['type'], Localized> = {
  rx: { bn: 'প্রেসক্রিপশন', en: 'Prescription' },
  lab: { bn: 'ল্যাব রিপোর্ট', en: 'Lab report' },
  stay: { bn: 'হাসপাতালে ভর্তি', en: 'Hospital stay' },
  vax: { bn: 'টিকা', en: 'Vaccine' },
  visit: { bn: 'ডাক্তার দেখানো', en: 'Doctor visit' },
}

const FOOD: Record<Medicine['food'], Localized> = {
  before: { bn: 'খাবারের আগে', en: 'before food' },
  after: { bn: 'খাবারের পরে', en: 'after food' },
  any: { bn: 'খাবারের আগে বা পরে, যেকোনো সময়', en: 'with or without food' },
}

const VERDICT: Record<LabValue['flag'], Localized> = {
  high: { bn: 'এই ফলটি লক্ষ্যমাত্রা বা স্বাভাবিকের চেয়ে বেশি।', en: 'This result is above the target or normal range.' },
  normal: { bn: 'এই ফলটি স্বাভাবিক সীমার মধ্যে।', en: 'This result is within the normal range.' },
  low: { bn: 'এই ফলটি স্বাভাবিকের চেয়ে কম।', en: 'This result is below the normal range.' },
}

const FLAG_WORD: Record<LabValue['flag'], Localized> = {
  high: { bn: 'বেশি', en: 'high' },
  normal: { bn: 'স্বাভাবিক', en: 'normal' },
  low: { bn: 'কম', en: 'low' },
}

/** "1 in the morning and 1 at night", from a "1+0+1" pattern. */
export function scheduleWords(pattern: string, lang: Lang): string {
  const [m, n, e] = parsePattern(pattern)
  const count = (v: number) => (v === 0.5 ? '½' : num(v, lang))
  const parts =
    lang === 'bn'
      ? [m && `সকালে ${count(m)}টি`, n && `দুপুরে ${count(n)}টি`, e && `রাতে ${count(e)}টি`]
      : [m && `${count(m)} in the morning`, n && `${count(n)} at midday`, e && `${count(e)} at night`]
  return parts.filter(Boolean).join(lang === 'bn' ? ' আর ' : ' and ')
}

const RULES: Record<string, ExplainFact> = {
  'rule:routine': {
    id: 'rule:routine',
    label: {
      bn: 'নিয়ম: প্রেসক্রিপশনের সময় ধরে রিমাইন্ডার (সকাল ৮টা, রাত ৯টা)',
      en: 'Rule: reminders follow the prescription times (8 am, 9 pm)',
    },
  },
  'rule:nostop': {
    id: 'rule:nostop',
    label: {
      bn: 'নিয়ম: ডাক্তারকে না জিজ্ঞেস করে ওষুধ বন্ধ নয় (প্রাথমিক নিয়ম, চিকিৎসকের পর্যালোচনা বাকি)',
      en: 'Rule: never stop a medicine without the doctor (starter rule, physician review pending)',
    },
  },
  'rule:hypo': {
    id: 'rule:hypo',
    label: {
      bn: 'নিয়ম: গ্লিক্লাজাইডে শর্করা কমে যাওয়ার সতর্কতা (ওষুধের লেবেল থেকে; চিকিৎসকের পর্যালোচনা বাকি)',
      en: 'Rule: the low-sugar warning for gliclazide (from the medicine label; physician review pending)',
    },
  },
  'rule:discuss': {
    id: 'rule:discuss',
    label: {
      bn: 'নিয়ম: অস্বাভাবিক ফল নিয়ে ডাক্তারের সঙ্গে কথা বলা (প্রাথমিক নিয়ম)',
      en: 'Rule: talk to the doctor about results outside the range (starter rule)',
    },
  },
}

export function buildExplanation(record: HealthRecord, person: Person, related: HealthRecord[]): Explanation {
  const facts = new Map<string, ExplainFact>()
  const cite = (fact: ExplainFact) => {
    if (!facts.has(fact.id)) facts.set(fact.id, fact)
    return fact.id
  }
  let n = 0
  const sentence = (text: Localized, factIds: string[]): ExplainSentence => ({ id: `s${++n}`, text, facts: factIds })

  const of = person.forms.possessive
  const to = person.forms.objective

  const recordFact = cite({
    id: 'record',
    label: both((l) => `${TYPE[record.type][l]} · ${date(record.date, l)} · ${record.provider[l]}`),
  })

  const medFact = (m: Medicine) =>
    cite({
      id: `med:${m.id}`,
      label: both(
        (l) =>
          `${m.brand} → ${m.generic} ${m.strength} · ${localizeDigits(m.pattern, l)} · ${FOOD[m.food][l]}${m.registryVerified ? (l === 'bn' ? ' · রেজিস্ট্রিতে যাচাই' : ' · registry verified') : ''}`,
      ),
    })

  const labFact = (v: LabValue, source: HealthRecord) =>
    cite({
      id: `lab:${source.id}:${v.id}`,
      label: both((l) => `${v.label[l]} ${withUnit(v, l)} · ${v.reference[l]} · ${date(source.date, l)}`),
    })

  const linkFact = (r: HealthRecord) =>
    cite({ id: `link:${r.id}`, label: both((l) => `${TYPE[r.type][l]} · ${date(r.date, l)}: ${r.title[l]}`) })

  const summary: ExplainSentence[] = []
  const medicines: ExplainMedicine[] = []
  const results: ExplainResult[] = []
  const next: ExplainSentence[] = []
  const questions: { id: string; text: Localized }[] = []
  const ask = (id: string, text: Localized) => {
    if (questions.length < 3 && !questions.some((q) => q.id === id)) questions.push({ id, text })
  }

  if (record.type === 'rx') {
    const meds = record.medicines ?? []
    summary.push(
      sentence(
        both((l) =>
          l === 'bn'
            ? `${date(record.date, l)} তারিখে ${doctor(record, l)} ${of.bn} জন্য এই প্রেসক্রিপশন লিখেছেন।`
            : `${doctor(record, l)} wrote this prescription for ${to.en} on ${date(record.date, l)}.`,
        ),
        [recordFact],
      ),
    )
    if (record.diagnosis) {
      const dx = cite({ id: 'dx', label: both((l) => (l === 'bn' ? `রোগ নির্ণয়: ${record.diagnosis![l]}` : `Diagnosis: ${record.diagnosis![l]}`)) })
      summary.push(
        sentence(
          both((l) => (l === 'bn' ? `এটি এই রোগগুলোর জন্য: ${record.diagnosis![l]}।` : `It is for ${lowerFirst(record.diagnosis![l])}.`)),
          [dx],
        ),
      )
    }
    // The test that led to this prescription, if any (TL-08).
    const cause = related.find((r) => r.ledTo?.includes(record.id) && r.type === 'lab')
    const off = cause?.labValues?.filter((v) => v.flag !== 'normal') ?? []
    if (cause && off.length) {
      const ids = [linkFact(cause), ...off.map((v) => labFact(v, cause))]
      const list = (l: Lang) =>
        off.map((v) => `${v.label[l]} ${withUnit(v, l)} (${FLAG_WORD[v.flag][l]})`).join(l === 'bn' ? ' আর ' : ' and ')
      summary.push(
        sentence(
          both((l) =>
            l === 'bn'
              ? `${date(cause.date, l)}-এর রক্ত পরীক্ষায় পাওয়া গিয়েছিল ${list(l)}; এই প্রেসক্রিপশন তার পরেই এসেছে।`
              : `It came after the blood test on ${date(cause.date, l)}, which found ${list(l)}.`,
          ),
          ids,
        ),
      )
    }
    if (meds.length) {
      summary.push(
        sentence(
          both((l) => (l === 'bn' ? `মোট ${num(meds.length, l)}টি ওষুধ খেতে হবে।` : `There are ${num(meds.length, l)} medicines to take.`)),
          meds.map(medFact),
        ),
      )
    }

    for (const m of meds) {
      const f = medFact(m)
      medicines.push({
        medicine: m,
        sentences: [
          sentence(
            both((l) => (l === 'bn' ? `${m.brand} আসলে ${m.generic} ${m.strength}। ${m.purpose.bn}` : `${m.brand} is ${m.generic} ${m.strength}. ${m.purpose.en}`)),
            [f],
          ),
          sentence(
            both((l) => {
              const words = `${scheduleWords(m.pattern, l)}, ${FOOD[m.food][l]}`
              return l === 'bn' ? `${words}।` : `${upperFirst(words)}.`
            }),
            [f],
          ),
        ],
      })
    }

    next.push(
      sentence(
        both((l) =>
          l === 'bn'
            ? 'প্রতিদিন একই সময়ে ওষুধ খান; মেডিব্রিজ সময়মতো মনে করিয়ে দেবে।'
            : 'Take each medicine at the same time every day; MediBridge will remind you.',
        ),
        [cite(RULES['rule:routine'])],
      ),
    )
    const hypo = meds.find((m) => m.generic === 'Gliclazide')
    if (hypo) {
      next.push(
        sentence(
          both((l) =>
            l === 'bn'
              ? `${hypo.brand}-এ রক্তে শর্করা বেশি কমে যেতে পারে। হাত কাঁপা, ঘাম বা মাথা ঘোরা হলে সঙ্গে সঙ্গে কিছু মিষ্টি খান আর ডাক্তারকে জানান।`
              : `${hypo.brand} can make blood sugar drop too low. If there is shaking, sweating or dizziness, eat something sweet at once and tell the doctor.`,
          ),
          [medFact(hypo), cite(RULES['rule:hypo'])],
        ),
      )
      ask('hypo', { bn: 'শর্করা খুব কমে গেলে আমরা কী করব?', en: 'If blood sugar drops too low, what should we do?' })
    }
    next.push(
      sentence(
        both((l) =>
          l === 'bn'
            ? 'ভালো লাগলেও ডাক্তারকে না জিজ্ঞেস করে কোনো ওষুধ বন্ধ করবেন না।'
            : 'Do not stop any medicine without asking the doctor, even when feeling well.',
        ),
        [cite(RULES['rule:nostop'])],
      ),
    )
    if (meds.some((m) => m.generic === 'Metformin' || m.generic === 'Gliclazide')) {
      ask('hba1c', { bn: 'আবার কবে HbA1c পরীক্ষা করাতে হবে?', en: 'When should HbA1c be tested again?' })
    }
    ask('howlong', { bn: 'এই ওষুধগুলো কত দিন চলবে?', en: 'How long should these medicines continue?' })
    ask('together', { bn: 'এই ওষুধগুলো কি অন্য ওষুধের সঙ্গে একসাথে খাওয়া যাবে?', en: 'Can these be taken together with any other medicines?' })
  }

  if (record.type === 'lab') {
    const values = record.labValues ?? []
    const off = values.filter((v) => v.flag !== 'normal')
    summary.push(
      sentence(
        both((l) =>
          l === 'bn'
            ? `${date(record.date, l)} তারিখে ${record.provider.bn}-এ ${of.bn} রক্ত পরীক্ষা হয়েছে।`
            : `${of.en} blood was tested at ${record.provider.en} on ${date(record.date, l)}.`,
        ),
        [recordFact],
      ),
    )
    summary.push(
      sentence(
        both((l) =>
          off.length
            ? l === 'bn'
              ? `${num(values.length, l)}টি ফলের মধ্যে ${num(off.length, l)}টি স্বাভাবিক সীমার বাইরে।`
              : `${num(off.length, l)} of the ${num(values.length, l)} results ${off.length === 1 ? 'is' : 'are'} outside the usual range.`
            : l === 'bn'
              ? `${num(values.length, l)}টি ফলই স্বাভাবিক সীমার মধ্যে।`
              : `All ${num(values.length, l)} results are within the usual range.`,
        ),
        values.map((v) => labFact(v, record)),
      ),
    )
    for (const target of (record.ledTo ?? []).map((id) => related.find((r) => r.id === id)).filter(Boolean) as HealthRecord[]) {
      summary.push(
        sentence(
          both((l) =>
            l === 'bn'
              ? `এই পরীক্ষার পরে ${date(target.date, l)}-এ ডাক্তার ওষুধ বদলেছেন।`
              : `After this test, the doctor changed the medicines on ${date(target.date, l)}.`,
          ),
          [linkFact(target)],
        ),
      )
    }

    // Results outside the range come first: they are what the family needs to see.
    for (const v of [...off, ...values.filter((x) => x.flag === 'normal')]) {
      const f = labFact(v, record)
      results.push({
        value: v,
        sentences: [
          sentence(
            both((l) => `${v.label[l]}: ${withUnit(v, l)} (${v.reference[l]})${l === 'bn' ? '।' : '.'}`),
            [f],
          ),
          sentence(both((l) => `${v.meaning[l]} ${VERDICT[v.flag][l]}`), [f]),
        ],
      })
    }

    next.push(
      sentence(
        off.length
          ? {
              bn: 'বাইরের ফলগুলো নিয়ে ডাক্তারের সঙ্গে কথা বলুন; নিজে নিজে ওষুধ বদলাবেন না।',
              en: 'Talk to the doctor about the results outside the range; do not change medicines on your own.',
            }
          : { bn: 'পরের নিয়মিত পরীক্ষা পর্যন্ত এভাবেই চালিয়ে যান।', en: 'Keep going as you are until the next routine check.' },
        [cite(RULES['rule:discuss'])],
      ),
    )
    for (const v of off) {
      if (v.id === 'hba1c') ask('hba1c-goal', { bn: 'HbA1c কত পর্যন্ত নামাতে হবে, আর কত দিনের মধ্যে?', en: 'What HbA1c should we aim for, and by when?' })
      if (v.id === 'fbs') ask('home-sugar', { bn: 'ঘরে কি শর্করা মাপা উচিত? কত দিন পরপর?', en: 'Should blood sugar be checked at home, and how often?' })
      if (v.id === 'ldl') ask('ldl', { bn: 'কোলেস্টেরলের ওষুধ কি দরকার?', en: 'Is a cholesterol medicine needed?' })
      if (v.id === 'hb') ask('hb', { bn: 'আয়রন বা অন্য চিকিৎসা কি দরকার?', en: 'Is iron or another treatment needed?' })
    }
    ask('repeat', { bn: 'এই পরীক্ষাগুলো আবার কবে করাতে হবে?', en: 'When should these tests be repeated?' })
    ask('food', { bn: 'খাবারে কী কী বদল আনা উচিত?', en: 'What changes to food would help?' })
  }

  return { summary, medicines, results, next, questions, facts: [...facts.values()] }
}

/** Every sentence in reading order, for the read-along player. */
export function readingOrder(e: Explanation): ExplainSentence[] {
  return [...e.summary, ...e.medicines.flatMap((m) => m.sentences), ...e.results.flatMap((r) => r.sentences), ...e.next]
}
