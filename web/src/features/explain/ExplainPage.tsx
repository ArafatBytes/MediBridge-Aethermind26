import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sun,
  Sunrise,
  Utensils,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { DoelPerch } from '@/components/brand/Doel'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { usePerson, useRecord, useRecords } from '@/data/hooks'
import type { LabValue, Localized } from '@/data/types'
import { PictureSchedule } from '@/features/records/PictureSchedule'
import { isExplainable, parsePattern, useRecordText } from '@/features/records/recordText'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { buildExplanation, labNumber, readingOrder, type ExplainSentence, type Explanation } from './buildExplanation'
import { useReadAloud } from './useReadAloud'

const EASE = [0.22, 1, 0.36, 1] as const

const FLAG: Record<LabValue['flag'], { Icon: typeof ArrowUp; cls: string; word: Localized }> = {
  high: { Icon: ArrowUp, cls: 'bg-danger-soft text-danger', word: { bn: 'বেশি', en: 'High' } },
  normal: { Icon: CircleCheck, cls: 'bg-brand-soft text-brand-strong', word: { bn: 'স্বাভাবিক', en: 'Normal' } },
  low: { Icon: ArrowDown, cls: 'bg-info-soft text-info', word: { bn: 'কম', en: 'Low' } },
}

const FOOD_WORD: Record<'before' | 'after' | 'any', Localized> = {
  before: { bn: 'খাবারের আগে', en: 'Before food' },
  after: { bn: 'খাবারের পরে', en: 'After food' },
  any: { bn: 'যেকোনো সময়', en: 'Any time' },
}

/* ------------------------------------------------------------------ */

interface TextContext {
  activeId: string | null
  factNo: Map<string, number>
}

/** One sentence, lit while it is being read, with numbered links to its facts (EX-05). */
function Sentence({ s, ctx }: { s: ExplainSentence; ctx: TextContext }) {
  const { L, lang, t } = useRecordText()
  const active = ctx.activeId === s.id
  const numbers = [...new Set(s.facts.map((f) => ctx.factNo.get(f)).filter((n): n is number => !!n))].sort((a, b) => a - b)
  return (
    <>
      <span
        data-sentence={s.id}
        className={cn(
          'rounded-[6px] transition-[background-color,box-shadow] duration-300 [box-decoration-break:clone]',
          active && 'bg-accent-soft shadow-[0_0_0_3px_var(--mb-accent-soft)]',
        )}
      >
        {L(s.text)}
        {numbers.length > 0 && (
          <span className="ms-0.5 inline-block -translate-y-[0.45em] text-[0.68em] font-bold leading-none text-brand-strong">
            {numbers.map((n, i) => (
              <span key={n}>
                {i > 0 ? <span aria-hidden>,</span> : null}
                <a href={`#fact-${n}`} aria-label={t('explain.fact', { n: formatNumber(n, lang) })} className="rounded-sm px-px hover:underline">
                  {formatNumber(n, lang)}
                </a>
              </span>
            ))}
          </span>
        )}
      </span>{' '}
    </>
  )
}

function Prose({ sentences, ctx, className }: { sentences: ExplainSentence[]; ctx: TextContext; className?: string }) {
  return (
    <p className={cn('text-[1.1rem] leading-[1.85]', className)}>
      {sentences.map((s) => (
        <Sentence key={s.id} s={s} ctx={ctx} />
      ))}
    </p>
  )
}

function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="lp-display lp-h3">
      {children}
    </h2>
  )
}

/* ------------------------------------------------------------------ */

function Player({ order, player }: { order: ExplainSentence[]; player: ReturnType<typeof useReadAloud> }) {
  const { t, L, lang } = useRecordText()
  const reduced = useReducedMotionConfig()
  const current = player.index >= 0 ? order[player.index] : null
  const started = player.index >= 0
  const progress = started ? (player.index + 1) / order.length : 0

  return (
    <section aria-labelledby="listen-title" className="relative overflow-hidden rounded-[32px] bg-[#0b1717] p-5 text-white shadow-3 sm:p-7">
      <span aria-hidden className="absolute -left-20 -top-24 size-80 rounded-full bg-[#0f766e] opacity-60 blur-[80px]" />
      <span aria-hidden className="absolute -bottom-28 -right-16 size-72 rounded-full bg-[#b45309] opacity-45 blur-[80px]" />
      <div className="relative">
        <div className="flex flex-wrap items-center gap-5">
          <span className="grid size-28 shrink-0 place-items-center rounded-full bg-white/95 shadow-[0_20px_50px_-20px_rgb(94_234_212/0.7)]">
            <DoelPerch pose={player.playing ? 'speaking' : 'listening'} repeat={player.playing} size={112} />
          </span>
          <div className="min-w-0 flex-[1_1_18rem]">
            <h2 id="listen-title" className="flex items-center gap-2 text-[0.9rem] font-semibold text-white/70">
              <span aria-hidden className="size-1.5 rounded-full bg-[#fbbf24]" />
              {t('explain.listen')}
            </h2>
            <div className="mt-2 min-h-[5.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={current?.id ?? 'ready'}
                  initial={reduced ? false : { opacity: 0, y: 8, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className={cn('leading-snug', current ? 'lp-display text-[calc(1.7rem*var(--lp-damp))]' : 'text-[1.05rem] text-white/80')}
                >
                  {current ? L(current.text) : t('explain.ready')}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* one segment per sentence; mouse users can jump, everyone else uses the buttons */}
        <div aria-hidden className="mt-5 flex h-6 items-center gap-1">
          {order.map((s, i) => (
            <button key={s.id} type="button" tabIndex={-1} className="flex h-full flex-1 items-center" onClick={() => player.jump(i)}>
              <span
                className={cn(
                  'h-1.5 w-full rounded-full transition-colors duration-300',
                  i < player.index ? 'bg-[#5eead4]' : i === player.index ? 'bg-[#fbbf24]' : 'bg-white/20',
                )}
              />
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={player.playing ? player.pause : player.play}
            className="inline-flex min-h-14 items-center gap-3 rounded-full bg-white py-2 ps-2 pe-6 text-[1.05rem] font-semibold text-[#0d1c1c] transition-transform hover:-translate-y-0.5"
          >
            <span className="grid size-10 place-items-center rounded-full bg-[#0d1c1c] text-white">
              {player.playing ? <Pause aria-hidden className="size-5" /> : <Play aria-hidden className="size-5 translate-x-px" />}
            </span>
            {player.playing ? t('explain.pause') : started ? t('explain.resume') : t('explain.play')}
          </button>
          {[
            { label: t('explain.prev'), Icon: ChevronLeft, on: () => player.jump(player.index - 1), off: player.index <= 0 },
            { label: t('explain.next'), Icon: ChevronRight, on: () => player.jump(player.index + 1), off: player.index >= order.length - 1 },
            { label: t('explain.restart'), Icon: RotateCcw, on: player.restart, off: false },
          ].map(({ label, Icon, on, off }) => (
            <button
              key={label}
              type="button"
              onClick={on}
              disabled={off}
              aria-label={label}
              title={label}
              className="grid size-12 place-items-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 disabled:opacity-40"
            >
              <Icon aria-hidden className="size-5" />
            </button>
          ))}
          <div role="radiogroup" aria-label={t('explain.speed')} className="ms-auto flex rounded-full border border-white/20 p-1">
            {(['slow', 'normal'] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                role="radio"
                aria-checked={player.speed === sp}
                onClick={() => player.setSpeed(sp)}
                className={cn(
                  'min-h-10 rounded-full px-4 text-[0.9rem] font-semibold transition-colors',
                  player.speed === sp ? 'bg-white text-[#0d1c1c]' : 'text-white/75 hover:text-white',
                )}
              >
                {t(`explain.${sp}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[0.85rem] text-white/65">
          <span className="tabular" aria-live="off">
            {started
              ? t('explain.sentenceOf', { n: formatNumber(player.index + 1, lang), total: formatNumber(order.length, lang) })
              : `${formatNumber(Math.round(progress * 100), lang)}%`}
          </span>
          <span className="max-w-[44rem]">
            {player.voice ? t('explain.voiceDevice', { name: player.voice.name }) : t('explain.voiceNone')}
          </span>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function DayGlance({ explanation }: { explanation: Explanation }) {
  const { t, lang } = useRecordText()
  const slots = [
    { key: 'morning', Icon: Sunrise, tone: 'bg-accent-soft text-accent-strong', pos: 0 },
    { key: 'noon', Icon: Sun, tone: 'bg-accent-soft text-accent-strong', pos: 1 },
    { key: 'night', Icon: Moon, tone: 'bg-info-soft text-info', pos: 2 },
  ] as const
  return (
    <Card className="p-5">
      <h2 className="text-[1.1rem] font-semibold">{t('explain.glance')}</h2>
      <ul className="mt-3 space-y-2">
        {slots.map(({ key, Icon, tone, pos }) => {
          const meds = explanation.medicines
            .map(({ medicine }) => ({ medicine, n: parsePattern(medicine.pattern)[pos] }))
            .filter((m) => m.n > 0)
          return (
            <li key={key} className="flex items-start gap-3 rounded-[18px] bg-surface-2 p-3">
              <span className={cn('grid size-11 shrink-0 place-items-center rounded-[14px]', tone)}>
                <Icon aria-hidden className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t(`dose.slot.${key}`)}</p>
                {meds.length ? (
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {meds.map(({ medicine, n }) => (
                      <li key={medicine.id} className="rounded-full bg-surface px-2.5 py-0.5 text-[0.85rem] font-semibold shadow-1">
                        <span lang="en">{medicine.brand}</span> × {formatNumber(n, lang)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">—</p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function ResultsGlance({ explanation }: { explanation: Explanation }) {
  const { t, L, lang } = useRecordText()
  return (
    <Card className="p-5">
      <h2 className="text-[1.1rem] font-semibold">{t('explain.glanceResults')}</h2>
      <ul className="mt-3 space-y-2">
        {explanation.results.map(({ value }) => {
          const f = FLAG[value.flag]
          return (
            <li key={value.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] bg-surface-2 px-3 py-2.5">
              <span className="font-semibold">{L(value.label)}</span>
              <span className="flex items-center gap-2">
                <span className="tabular">
                  {labNumber(value.value, lang)} <span className="text-sm text-muted">{value.unit}</span>
                </span>
                <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.8rem] font-semibold', f.cls)}>
                  <f.Icon aria-hidden className="size-3.5" />
                  {L(f.word)}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Questions({ explanation }: { explanation: Explanation }) {
  const { t, L, lang } = useRecordText()
  const [ticked, setTicked] = useState<Set<string>>(() => new Set(explanation.questions.slice(0, 2).map((q) => q.id)))
  return (
    <Card className="p-5">
      <h2 className="text-[1.1rem] font-semibold">{t('explain.questions')}</h2>
      <p className="mt-0.5 text-sm text-muted">{t('explain.questionsHint')}</p>
      <ul className="mt-3 space-y-2">
        {explanation.questions.map((q) => {
          const on = ticked.has(q.id)
          return (
            <li key={q.id}>
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-[16px] border p-3 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                  on ? 'border-brand/40 bg-brand-soft' : 'border-[var(--lp-line-strong)] hover:bg-surface-2',
                )}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={on}
                  onChange={() =>
                    setTicked((prev) => {
                      const next = new Set(prev)
                      if (next.has(q.id)) next.delete(q.id)
                      else next.add(q.id)
                      return next
                    })
                  }
                />
                <span
                  aria-hidden
                  className={cn(
                    'mt-0.5 grid size-6 shrink-0 place-items-center rounded-[8px] border-2 transition-colors',
                    on ? 'border-brand bg-brand text-on-brand' : 'border-[var(--lp-line-strong)] bg-surface',
                  )}
                >
                  {on ? <Check className="size-4" strokeWidth={3} /> : null}
                </span>
                <span className="leading-snug">{L(q.text)}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <Button
        className="mt-4 w-full"
        onClick={() =>
          toast(
            ticked.size
              ? { title: t('explain.shareToast', { n: formatNumber(ticked.size, lang) }), tone: 'neutral' }
              : { title: t('explain.shareNone'), tone: 'neutral' },
          )
        }
      >
        <Send aria-hidden />
        {t('explain.share')}
      </Button>
    </Card>
  )
}

function Facts({ explanation }: { explanation: Explanation }) {
  const { t, L, lang } = useRecordText()
  return (
    <Card className="p-5">
      <h2 className="text-[1.1rem] font-semibold">{t('explain.facts')}</h2>
      <p className="mt-1 text-sm text-muted">{t('explain.factsNote')}</p>
      <ol className="mt-3 space-y-1.5">
        {explanation.facts.map((f, i) => (
          <li
            key={f.id}
            id={`fact-${i + 1}`}
            className="flex scroll-mt-28 gap-2.5 rounded-[12px] px-2 py-1.5 text-[0.9rem] leading-snug transition-colors target:bg-accent-soft"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-2 text-[0.75rem] font-bold tabular text-brand-strong">
              {formatNumber(i + 1, lang)}
            </span>
            <span className="min-w-0">{L(f.label)}</span>
          </li>
        ))}
      </ol>
    </Card>
  )
}

/* ------------------------------------------------------------------ */

function ExplainSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <Skeleton className="h-10 w-40 rounded-full" />
      <Skeleton className="h-16 w-2/3" />
      <Skeleton className="h-64 rounded-[32px]" />
      <Skeleton className="h-72 rounded-lg" />
    </div>
  )
}

/** Screen 2 · A prescription or lab report, explained in plain words and read aloud (EX-01–06). */
export function ExplainPage() {
  const { id = '' } = useParams()
  const { t, L, lang, typeLabel, longDate } = useRecordText()
  const reduced = useReducedMotionConfig()
  const recordQuery = useRecord(id)
  const record = recordQuery.data
  const personQuery = usePerson(record?.personId ?? '')
  const relatedQuery = useRecords(record?.personId ?? '')
  const person = personQuery.data
  const [follow, setFollow] = useState(true)

  const explanation = useMemo(
    () => (record && person && relatedQuery.data ? buildExplanation(record, person, relatedQuery.data) : null),
    [record, person, relatedQuery.data],
  )
  const order = useMemo(() => (explanation ? readingOrder(explanation) : []), [explanation])
  const spoken = useMemo(() => order.map((s) => ({ id: s.id, text: s.text[lang] })), [order, lang])
  const player = useReadAloud(spoken, lang)
  const activeId = player.index >= 0 ? (order[player.index]?.id ?? null) : null
  const factNo = useMemo(() => new Map((explanation?.facts ?? []).map((f, i) => [f.id, i + 1])), [explanation])
  const ctx: TextContext = { activeId, factNo }

  // Keep the sentence being read in view, unless the reader turns this off.
  useEffect(() => {
    if (!activeId || !player.playing || !follow) return
    document
      .querySelector(`[data-sentence="${activeId}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [activeId, player.playing, follow, reduced])

  if (recordQuery.isPending || (record && (!person || !explanation))) return <ExplainSkeleton />

  if (!record || !isExplainable(record) || !explanation || !person) {
    return (
      <div className="grid place-items-center gap-4 py-16 text-center">
        <DoelPerch pose="concerned" size={96} />
        <p className="max-w-sm text-lg">{record ? t('explain.notExplainable') : t('detail.notFound')}</p>
        <Button asChild>
          <Link to={record ? `/records/${record.id}` : '/timeline'}>{t('explain.back')}</Link>
        </Button>
      </div>
    )
  }

  const typeWord = lang === 'en' ? typeLabel(record.type).toLowerCase() : typeLabel(record.type)

  return (
    <div className="space-y-8">
      <Button asChild variant="secondary" size="sm">
        <Link to={`/records/${record.id}`}>
          <ArrowLeft aria-hidden />
          {t('explain.back')}
        </Link>
      </Button>

      <PageHeader
        eyebrow={`${t('explain.eyebrow')} · ${longDate(record.date)}`}
        title={
          <>
            {L(person.forms.possessive)} {typeWord}, <em className="lp-italic">{t('explain.titleEm')}</em>
          </>
        }
        sub={L(record.title)}
      />

      <Player order={order} player={player} />

      <label className="-mt-4 flex w-fit cursor-pointer items-center gap-2.5 text-[0.95rem] font-medium">
        <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} className="size-5 accent-[var(--mb-brand)]" />
        {t('explain.follow')}
      </label>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="space-y-8">
          <section aria-labelledby="ex-summary">
            <Card className="p-5 sm:p-7">
              <p id="ex-summary" className="lp-eyebrow inline-flex items-center gap-2">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {t('explain.summary')}
              </p>
              <Prose sentences={explanation.summary} ctx={ctx} className="mt-3 text-[1.2rem]" />
            </Card>
          </section>

          {explanation.medicines.length > 0 && (
            <section aria-labelledby="ex-medicines" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <SectionTitle id="ex-medicines">{t('explain.medicines')}</SectionTitle>
                <span className="text-sm font-semibold text-muted">
                  {t('explain.medicinesCount', { n: formatNumber(explanation.medicines.length, lang) })}
                </span>
              </div>
              <ol className="space-y-3">
                {explanation.medicines.map(({ medicine, sentences }, i) => (
                  <motion.li
                    key={medicine.id}
                    initial={reduced ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                    transition={{ duration: 0.5, ease: EASE, delay: Math.min(i, 3) * 0.05 }}
                  >
                    <Card className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-[var(--lp-pill)] text-[var(--lp-on-pill)]">
                          <svg viewBox="0 0 24 12" className="w-6" aria-hidden>
                            <rect x="1" y="1" width="22" height="10" rx="5" fill="currentColor" />
                            <line x1="12" y1="1" x2="12" y2="11" stroke="var(--lp-pill)" strokeWidth="1.6" />
                          </svg>
                        </span>
                        <h3 className="min-w-0 flex-1">
                          <span lang="en" className="block text-[1.25rem] font-semibold leading-snug">
                            {medicine.brand}
                          </span>
                          <span className="block text-[0.95rem] text-muted">
                            {L(medicine.form)} · <span lang="en">{medicine.generic} {medicine.strength}</span>
                          </span>
                        </h3>
                      </div>
                      <Prose sentences={sentences} ctx={ctx} className="mt-4" />
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <PictureSchedule pattern={medicine.pattern} />
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lp-line-strong)] px-3 py-1 text-sm font-semibold">
                          <Utensils aria-hidden className="size-4" />
                          {L(FOOD_WORD[medicine.food])}
                        </span>
                      </div>
                    </Card>
                  </motion.li>
                ))}
              </ol>
            </section>
          )}

          {explanation.results.length > 0 && (
            <section aria-labelledby="ex-results" className="space-y-4">
              <SectionTitle id="ex-results">{t('explain.results')}</SectionTitle>
              <ol className="space-y-3">
                {explanation.results.map(({ value, sentences }) => {
                  const f = FLAG[value.flag]
                  return (
                    <li key={value.id}>
                      <Card className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                          <h3 className="text-[1.15rem] font-semibold">{L(value.label)}</h3>
                          <p className="flex items-center gap-3">
                            <span className="lp-display text-[2.4rem] leading-none tabular">
                              {labNumber(value.value, lang)}
                              <span className="ms-1 font-sans text-base text-muted">{value.unit}</span>
                            </span>
                            <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold', f.cls)}>
                              <f.Icon aria-hidden className="size-4" />
                              {L(f.word)}
                            </span>
                          </p>
                        </div>
                        <Prose sentences={sentences} ctx={ctx} className="mt-3" />
                      </Card>
                    </li>
                  )
                })}
              </ol>
            </section>
          )}

          <section aria-labelledby="ex-next">
            <Card className="p-5 sm:p-7">
              <SectionTitle id="ex-next">{t('explain.nextSteps')}</SectionTitle>
              <ul className="mt-4 space-y-3">
                {explanation.next.map((s) => (
                  <li key={s.id} className="flex items-start gap-3">
                    <span className="mt-1.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
                      <Check aria-hidden className="size-3.5" strokeWidth={3.5} />
                    </span>
                    <Prose sentences={[s]} ctx={ctx} />
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          {explanation.medicines.length > 0 ? <DayGlance explanation={explanation} /> : <ResultsGlance explanation={explanation} />}
          <Questions key={record.id} explanation={explanation} />
          <p className="flex items-start gap-3 rounded-lg border border-accent/30 bg-accent-soft p-4 text-[0.95rem] leading-relaxed text-ink">
            <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-accent-strong" />
            {t('explain.notAdvice')}
          </p>
          <Facts explanation={explanation} />
        </aside>
      </div>
    </div>
  )
}
