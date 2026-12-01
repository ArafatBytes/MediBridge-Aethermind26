import {
  ArrowLeft,
  ArrowRight,
  Check,
  FlaskConical,
  MessageSquareQuote,
  Pause,
  Play,
  Plus,
  Ruler,
  SkipForward,
  TriangleAlert,
} from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { toast } from '@/components/ui/toast'
import { useRecordActions } from '@/data/hooks'
import type { SampleDocument } from '@/data/mock/samples'
import type { HealthRecord, Person } from '@/data/types'
import { useRecordText } from '@/features/records/recordText'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { PaperPane } from './PaperPane'
import { checksOf, fieldsOf, StructuredCard } from './StructuredCard'

const EASE = [0.22, 1, 0.36, 1] as const

/** The five pipeline steps of FEATURES §17, in order: Ingest, Structure, Ground, Reason, Explain. */
const STAGES = ['read', 'structure', 'check', 'link', 'explain'] as const

interface Beat {
  stage: number
  /** How long this beat stays on screen before the next one, in ms. */
  ms: number
}

/**
 * One beat per thing that happens: the scan, each field settling, each check
 * stamping, the link, the note. No stage runs longer than 5 s (WCAG 2.2.2).
 * In the build these beats follow real pipeline statuses, not a timer.
 */
function buildBeats(fields: number, checks: number): Beat[] {
  const run = (stage: number, count: number, each: number, hold: number) =>
    Array.from({ length: count }, (_, i) => ({ stage, ms: i === count - 1 ? hold : each }))
  return [
    ...run(0, 1, 0, 2600),
    ...run(1, fields, 420, 1400),
    ...run(2, checks, 520, 1500),
    ...run(3, 1, 0, 3400),
    ...run(4, 1, 0, 3400),
  ]
}

/** The visible stage list: what each step is called, who does it, and how far the paper has come (plan §2, rule 3). */
function Pipeline({ stage, className }: { stage: number; className?: string }) {
  const { lang, t } = useRecordText()
  return (
    <Card className={cn('grid gap-x-8 gap-y-3 p-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]', className)}>
      <h2 className="lp-eyebrow inline-flex items-center gap-2 lg:col-span-2">
        <span aria-hidden className="size-1.5 rounded-full bg-accent" />
        {t('add.journey.pipeline')}
      </h2>
      <ol className="space-y-1">
        {STAGES.map((id, i) => {
          const status = i < stage ? 'done' : i === stage ? 'current' : 'upcoming'
          // Steps 1–4 are the team's own rules and official data; only step 5 is the language model.
          const WhoIcon = id === 'explain' ? MessageSquareQuote : Ruler
          return (
            <li
              key={id}
              aria-current={status === 'current' ? 'step' : undefined}
              className={cn(
                'flex items-start gap-3 rounded-[16px] border-theme p-2.5 transition-colors duration-300',
                status === 'current' ? 'border-[var(--lp-line-strong)] bg-surface-2' : 'border-transparent',
              )}
            >
              <span
                className={cn(
                  'tabular grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold',
                  status === 'done' && 'bg-brand text-on-brand',
                  status === 'current' && 'bg-[var(--lp-pill)] text-[var(--lp-on-pill)]',
                  status === 'upcoming' && 'border-2 border-dashed border-[var(--lp-line-strong)] text-muted',
                )}
              >
                {status === 'done' ? <Check className="size-4" strokeWidth={3} aria-hidden /> : formatNumber(i + 1, lang)}
              </span>
              <span className="min-w-0 flex-1 leading-snug">
                <span className={cn('block font-semibold', status === 'upcoming' && 'text-muted')}>
                  {t(`add.journey.stage.${id}.name`)}{' '}
                  <span lang="en" className="font-normal text-muted">
                    · {t(`add.journey.stage.${id}.term`)}
                  </span>
                </span>
                {/* who does this step, and how far it has got: in words, not colour alone (AX-02) */}
                <span className="mt-0.5 flex flex-wrap items-center justify-between gap-x-3 text-[0.82rem] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <WhoIcon className="size-[1.05em] shrink-0" aria-hidden />
                    {id === 'explain' ? t('add.journey.byModel') : t('add.journey.byRules')}
                  </span>
                  <span className={cn('font-semibold', status === 'current' && 'text-ink')}>{t(`add.journey.status.${status}`)}</span>
                </span>
              </span>
            </li>
          )
        })}
      </ol>
      <p className="border-t border-[var(--lp-line)] pt-4 text-sm leading-relaxed text-muted lg:self-start lg:border-l lg:border-t-0 lg:pl-8 lg:pt-2">
        {t('add.journey.who')}
      </p>
    </Card>
  )
}

/**
 * The five steps by name at the top of the journey, so they are in view on a phone
 * too while the paper is read (plan §2, rule 3). Done, now and to come differ in
 * shape (tick, filled, dashed) and in words, not by colour alone (AX-02).
 */
function StageStrip({ stage }: { stage: number }) {
  const { lang, t } = useRecordText()
  return (
    <ol aria-label={t('add.journey.pipeline')} className="mt-3 flex flex-wrap gap-1.5">
      {STAGES.map((id, i) => {
        const status = i < stage ? 'done' : i === stage ? 'current' : 'upcoming'
        return (
          <li
            key={id}
            aria-current={status === 'current' ? 'step' : undefined}
            className={cn(
              'inline-flex grow items-center gap-1.5 rounded-full border-theme py-1 pl-1 pr-3 text-sm font-semibold transition-colors duration-300',
              status === 'done' && 'border-transparent bg-brand-soft text-brand-strong',
              status === 'current' && 'border-transparent bg-[var(--lp-pill)] text-[var(--lp-on-pill)]',
              status === 'upcoming' && 'border-dashed border-[var(--lp-line-strong)] text-muted',
            )}
          >
            <span
              className={cn(
                'tabular grid size-6 shrink-0 place-items-center rounded-full text-xs',
                status === 'upcoming' ? 'bg-surface-2' : 'bg-surface text-ink',
              )}
            >
              {status === 'done' ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : formatNumber(i + 1, lang)}
            </span>
            {t(`add.journey.stage.${id}.name`)}
            <span className="sr-only">: {t(`add.journey.status.${status}`)}</span>
          </li>
        )
      })}
    </ol>
  )
}

interface JourneyProps {
  sample: SampleDocument
  person: Person
  /** The earlier record this paper follows from, if the linking rules found one (PL-06). */
  linked?: HealthRecord
  onBack: () => void
}

/**
 * One sample paper's journey: read, structured, checked, linked and explained,
 * then reviewed by the person and placed on the timeline (signature moment 1,
 * "paper → node"). The stages advance by themselves with short pauses and can
 * be paused, stepped or skipped at any time.
 */
export function Journey({ sample, person, linked, onBack }: JourneyProps) {
  const { L, lang, t } = useRecordText()
  const navigate = useNavigate()
  const reduced = useReducedMotionConfig()
  const { add } = useRecordActions()
  const { record } = sample
  const fields = useMemo(() => fieldsOf(record), [record])
  const checks = useMemo(() => checksOf(fields), [fields])
  const beats = useMemo(() => buildBeats(fields.length, checks.length), [fields, checks])

  const [beat, setBeat] = useState(0)
  const [paused, setPaused] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [nudge, setNudge] = useState(false)
  const [landing, setLanding] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)

  const review = beat >= beats.length
  const stage = review ? STAGES.length : beats[beat].stage
  const firstOf = (s: number) => beats.findIndex((b) => b.stage === s)
  /** How many beats of a stage have played: all of them once the stage is behind us. */
  const played = (s: number) => (stage > s ? Infinity : stage === s ? beat - firstOf(s) + 1 : 0)
  const revealed = Math.min(played(1), fields.length)
  const checked = Math.min(played(2), checks.length)

  useEffect(() => {
    if (paused || review) return
    const id = window.setTimeout(() => setBeat((b) => b + 1), beats[beat].ms)
    return () => window.clearTimeout(id)
  }, [beat, beats, paused, review])

  // Keyboard and screen-reader users start at the stage heading, and again at the review.
  useEffect(() => {
    headingRef.current?.focus()
  }, [review])

  // The card has shrunk into its glyph: go and watch it land on the timeline.
  useEffect(() => {
    if (!landing) return
    const id = window.setTimeout(
      () => {
        // The toast is also the polite announcement that the record was added.
        toast({
          title: t('add.review.added', { of: person.forms.possessive[lang] }),
          description: t('add.review.addedBody', { title: record.title[lang] }),
          tone: 'success',
        })
        void navigate(`/timeline?p=${record.personId}&new=${record.id}`)
      },
      reduced ? 400 : 1000,
    )
    return () => window.clearTimeout(id)
  }, [landing, reduced, navigate, t, lang, person, record])

  const next = () => {
    const start = firstOf(stage + 1)
    if (start < 0) setBeat(beats.length)
    // While paused nothing plays by itself, so the next stage is shown complete.
    else setBeat(paused ? beats.findLastIndex((b) => b.stage === stage + 1) : start)
  }

  // The confirm button goes once it is pressed: focus moves on to the one action left (WCAG 2.4.3).
  const onConfirm = () => {
    setConfirmed(true)
    addRef.current?.focus()
  }

  const addToTimeline = async () => {
    if (!confirmed) {
      setNudge(true)
      confirmRef.current?.focus()
      return
    }
    try {
      await add(record, sample.ledFrom)
      setLanding(true)
    } catch {
      toast({ title: t('add.review.failed'), tone: 'danger' })
    }
  }

  const stageId = STAGES[Math.min(stage, STAGES.length - 1)]
  // A paper with no lab values (the vaccination card) only has its name to check.
  const nameOnly = stageId === 'check' && !record.labValues
  const doing = nameOnly ? t('add.journey.checkNameOnly') : t(`add.journey.stage.${stageId}.doing`)
  const stageOf = t('add.journey.stageOf', { n: formatNumber(stage + 1, lang), total: formatNumber(STAGES.length, lang) })
  // What the paper pane points at: the date to confirm, the field just lifted or the value just checked.
  let focus: string | undefined
  if (review) focus = confirmed ? undefined : 'date'
  else if (stage === 1) focus = fields[revealed - 1]?.id
  else if (stage === 2) focus = checks[checked - 1]?.id
  const announcement = landing
    ? t('add.review.landing')
    : review
      ? ''
      : t('add.journey.announce', { step: stageOf, name: t(`add.journey.stage.${stageId}.name`), doing })

  return (
    <div className="space-y-6">
      <Button variant="secondary" onClick={onBack} disabled={landing}>
        <ArrowLeft aria-hidden />
        {t('add.journey.back')}
      </Button>

      <section aria-labelledby="add-stage" className="space-y-5">
        <div>
          <h2 id="add-stage" ref={headingRef} tabIndex={-1} className="lp-display lp-h3 outline-none">
            {review ? (
              t('add.review.title')
            ) : (
              <>
                <span className="tabular">{stageOf}</span> · {t(`add.journey.stage.${stageId}.name`)}{' '}
                <span lang="en" className="text-muted">
                  · {t(`add.journey.stage.${stageId}.term`)}
                </span>
              </>
            )}
          </h2>
          <StageStrip stage={stage} />
          <p className="mt-3 text-[1.05rem] leading-relaxed text-muted">{review ? t('add.review.sub') : doing}</p>
          <p className="mt-2 flex items-start gap-2 text-sm font-semibold leading-snug text-accent-strong">
            <FlaskConical className="mt-0.5 size-[1.1em] shrink-0" aria-hidden />
            {t('add.journey.simulated')}
          </p>
        </div>

        {!review && (
          <div className="flex flex-wrap gap-2">
            <Button onClick={next}>
              {t('add.journey.next')}
              <ArrowRight aria-hidden />
            </Button>
            <Button variant="secondary" onClick={() => setPaused((p) => !p)}>
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
              {paused ? t('add.journey.resume') : t('add.journey.pause')}
            </Button>
            <Button variant="ghost" onClick={() => setBeat(beats.length)}>
              <SkipForward aria-hidden />
              {t('add.journey.skip')}
            </Button>
          </div>
        )}

        <motion.div
          className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-cols-2"
          animate={landing ? (reduced ? { opacity: 0 } : { opacity: 0, scale: 0.15 }) : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <PaperPane sample={sample} scanning={stage === 0} lifted={fields.slice(0, revealed).map((f) => f.id)} focus={focus} />
          <StructuredCard
            sample={sample}
            person={person}
            linked={linked}
            fields={fields}
            revealed={revealed}
            checked={checked}
            showLink={stage >= 3}
            showExplain={stage >= 4}
            review={review ? { confirmed, onConfirm, confirmRef } : undefined}
          />
        </motion.div>

        {review && (
          <div className="space-y-3">
            {nudge && !confirmed && (
              <p role="alert" className="flex items-start gap-2 rounded-[16px] bg-accent-soft p-3 font-semibold leading-snug text-accent-strong">
                <TriangleAlert className="mt-0.5 size-[1.15em] shrink-0" aria-hidden />
                {t('add.review.checkFirst')}
              </p>
            )}
            <div className="flex justify-end">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <button ref={addRef} type="button" onClick={addToTimeline} disabled={landing}>
                  <Plus aria-hidden />
                  {t('add.review.add', { of: L(person.forms.possessive) })}
                </button>
              </Button>
            </div>
          </div>
        )}
      </section>

      <Pipeline stage={stage} />

      {/* Each stage is announced as it starts (polite, so it never interrupts). */}
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {/* The card shrinks into the shape its record takes on the timeline: a square, a triangle (TL-07). */}
      {landing && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-40 grid place-items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="grid justify-items-center gap-3">
            <motion.span
              className="lp-card grid size-24 place-items-center rounded-[28px]"
              initial={{ scale: 2.4 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 240, damping: 15, delay: 0.15 }}
            >
              <RecordGlyph type={record.type} size={48} />
            </motion.span>
            <p className="lp-glass rounded-full px-4 py-1.5 font-semibold">{t('add.review.landing')}</p>
          </div>
        </motion.div>
      )}
    </div>
  )
}
