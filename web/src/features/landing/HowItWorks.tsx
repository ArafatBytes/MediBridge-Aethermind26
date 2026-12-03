import { BadgeCheck, BellRing, Camera, Check, FileText, Pause, Play, ScanLine, Sparkles, Users } from 'lucide-react'
import { AnimatePresence, motion, useInView, useReducedMotionConfig } from 'motion/react'
import { Tabs } from 'radix-ui'
import { useEffect, useRef, useState } from 'react'
import { Doel } from '@/components/brand/Doel'
import { MEDICINES } from '@/data/mock/medicines'
import { PictureSchedule } from '@/features/records/PictureSchedule'
import { PrescriptionScan } from '@/features/records/scans/PrescriptionScan'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { COPY } from './copy'
import { MiniGlyph } from './HeroMocks'
import { EASE, SectionHeading } from './parts'

const STEP_MS = 6000
const STEP_ICONS = [Camera, Sparkles, Users]

function SnapVisual() {
  const L = useLocalized()
  return (
    <div className="relative mx-auto h-full max-w-[22rem]">
      <div className="relative h-full overflow-hidden rounded-[28px] bg-[#0d1c1c] p-4 shadow-[var(--lp-shadow-lg)]">
        <div className="relative mx-auto h-full overflow-hidden rounded-[16px]" style={{ ['--lp-scan-h' as string]: '100%' }}>
          <div className="origin-top rotate-[-1.5deg] scale-[1.02]">
            <PrescriptionScan title={L(COPY.how.sample)} />
          </div>
          {/* viewfinder corners */}
          {['left-3 top-3 border-l-[3px] border-t-[3px] rounded-tl-xl', 'right-3 top-3 border-r-[3px] border-t-[3px] rounded-tr-xl', 'left-3 bottom-3 border-l-[3px] border-b-[3px] rounded-bl-xl', 'right-3 bottom-3 border-r-[3px] border-b-[3px] rounded-br-xl'].map(
            (c) => (
              <span key={c} aria-hidden className={cn('absolute size-8 border-[#5eead4]', c)} />
            ),
          )}
          <span aria-hidden className="lp-scan-beam absolute inset-x-0 top-0 block h-14" style={{ background: 'linear-gradient(to bottom, transparent, rgb(94 234 212 / 0.28) 80%, #5eead4 100%)', boxShadow: '0 6px 18px rgb(94 234 212 / 0.5)' }} />
        </div>
      </div>
      <span className="lp-glass absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-[0.9rem] font-semibold whitespace-nowrap">
        <ScanLine aria-hidden className="size-4 text-brand" />
        {L(COPY.how.scanning)}
      </span>
    </div>
  )
}

function ExplainVisual() {
  const L = useLocalized()
  const meds = Object.values(MEDICINES)
  return (
    <div className="lp-card mx-auto flex h-full max-w-[28rem] flex-col rounded-[28px] p-4 sm:p-5">
      <p className="flex items-center gap-2 font-semibold">
        <span className="grid size-7 place-items-center rounded-full bg-brand text-on-brand">
          <Check aria-hidden className="size-4" strokeWidth={3} />
        </span>
        {L(COPY.how.found)}
      </p>
      <ul className="mt-3 space-y-2 overflow-hidden">
        {meds.map((m, i) => (
          <motion.li
            key={m.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.12, duration: 0.5, ease: EASE }}
            className="flex flex-col gap-2 rounded-[16px] bg-surface-2 p-2.5 sm:flex-row sm:items-center sm:gap-3"
          >
            <span className="min-w-0 flex-1 leading-tight">
              <span className="flex flex-wrap items-center gap-x-1.5 text-[0.92rem] font-semibold">
                <span lang="en">{m.brand}</span>
                <span aria-hidden className="text-muted">→</span>
                <span lang="en" className="text-brand-strong">
                  {m.generic}
                </span>
                {m.registryVerified ? <BadgeCheck aria-hidden className="size-4 text-brand" /> : null}
              </span>
              <span className="mt-0.5 block truncate text-[0.8rem] text-muted">{L(m.purpose)}</span>
            </span>
            <span className="shrink-0 max-sm:[&>div]:w-full">
              <PictureSchedule pattern={m.pattern} size="sm" />
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

function ShareVisual() {
  const L = useLocalized()
  const nodes = [
    { type: 'rx' as const, x: 30 },
    { type: 'lab' as const, x: 90 },
    { type: 'stay' as const, x: 150 },
    { type: 'vax' as const, x: 205 },
    { type: 'lab' as const, x: 260 },
  ]
  return (
    <div className="relative mx-auto flex h-full max-w-[28rem] flex-col justify-center gap-4">
      <div className="lp-card rounded-[24px] p-4">
        <svg viewBox="0 0 340 90" className="w-full overflow-visible" aria-hidden>
          <line x1="10" x2="330" y1="60" y2="60" stroke="var(--mb-line)" strokeWidth="2.5" strokeLinecap="round" />
          <motion.path
            d="M260 48 Q285 14 310 48"
            fill="none"
            stroke="var(--mb-accent)"
            strokeWidth="2.4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.7, duration: 0.6 }}
          />
          {nodes.map((n, i) => (
            <MiniGlyph key={i} type={n.type} x={n.x} y={60} />
          ))}
          <motion.g initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.25 }}>
            <MiniGlyph type="rx" x={310} y={60} r={9} ring />
          </motion.g>
        </svg>
      </div>
      {[
        { Icon: FileText, title: COPY.how.addedTitle, body: COPY.how.addedBody, delay: 0.9 },
        { Icon: BellRing, title: COPY.how.remindersOn, body: null, delay: 1.25 },
      ].map(({ Icon, title, body, delay }) => (
        <motion.div
          key={title.en}
          initial={{ opacity: 0, x: 24, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ delay, duration: 0.5, ease: EASE }}
          className="lp-glass flex items-center gap-3 rounded-[20px] p-3"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong">
            <Icon aria-hidden className="size-5" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-semibold">{L(title)}</span>
            {body ? <span className="mt-0.5 block text-[0.85rem] text-[var(--lp-muted)]">{L(body)}</span> : null}
          </span>
        </motion.div>
      ))}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }} className="flex justify-end">
        <Doel pose="happy" size={76} />
      </motion.div>
    </div>
  )
}

const VISUALS = [SnapVisual, ExplainVisual, ShareVisual]

export function HowItWorks() {
  const L = useLocalized()
  const lang = useLang()
  const reduced = useReducedMotionConfig()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovering, setHovering] = useState(false)
  const playing = !reduced && !paused && !hovering && inView

  useEffect(() => {
    if (!playing) return
    const id = window.setTimeout(() => setStep((s) => (s + 1) % 3), STEP_MS)
    return () => window.clearTimeout(id)
  }, [playing, step])

  const Visual = VISUALS[step]

  return (
    <section id="how" aria-labelledby="how-title" className="relative scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32">
      <SectionHeading id="how-title" eyebrow={COPY.how.eyebrow} title={COPY.how.title} />
      <div
        ref={ref}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovering(true)}
        onPointerLeave={() => setHovering(false)}
        className="relative mx-auto mt-14 max-w-[76rem] overflow-hidden rounded-[36px] border border-[var(--lp-line)] p-3 sm:p-4"
        style={{ background: 'linear-gradient(140deg, color-mix(in oklab, var(--lp-glow-1) 45%, var(--lp-bg)), var(--lp-bg) 45%, color-mix(in oklab, var(--lp-glow-2) 45%, var(--lp-bg)))' }}
      >
        <Tabs.Root value={String(step)} onValueChange={(v) => setStep(Number(v))} orientation="vertical" className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="flex flex-col gap-3 p-2 sm:p-4">
            <Tabs.List aria-label={L(COPY.how.eyebrow)} className="flex flex-col gap-2">
              {COPY.how.steps.map((s, i) => {
                const Icon = STEP_ICONS[i]
                const on = i === step
                return (
                  <Tabs.Trigger
                    key={i}
                    value={String(i)}
                    className={cn(
                      'group relative overflow-hidden rounded-[22px] p-4 text-start transition-colors sm:p-5',
                      on ? 'lp-card' : 'hover:bg-[var(--lp-card)]',
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={cn(
                          'grid size-10 shrink-0 place-items-center rounded-full transition-colors',
                          on ? 'bg-[var(--lp-pill)] text-[var(--lp-on-pill)]' : 'border border-[var(--lp-line-strong)] text-[var(--lp-muted)]',
                        )}
                      >
                        <Icon aria-hidden className="size-[1.15rem]" />
                      </span>
                      <span className="text-[0.8rem] font-semibold text-[var(--lp-faint)] tabular">
                        {formatNumber(i + 1, lang, { minimumIntegerDigits: 2 })}
                      </span>
                      <span className={cn('text-[1.12rem] leading-snug font-semibold', !on && 'text-[var(--lp-muted)]')}>{L(s.title)}</span>
                    </span>
                    <AnimatePresence initial={false}>
                      {on ? (
                        <motion.span
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: EASE }}
                          className="block overflow-hidden"
                        >
                          <span className="block pt-3 text-[0.98rem] leading-relaxed text-[var(--lp-muted)]">{L(s.body)}</span>
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                    {on && playing ? (
                      <motion.span
                        key={`bar-${step}`}
                        aria-hidden
                        className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-brand"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: STEP_MS / 1000, ease: 'linear' }}
                      />
                    ) : null}
                  </Tabs.Trigger>
                )
              })}
            </Tabs.List>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 px-2 pt-2">
              <p className="text-[0.85rem] text-[var(--lp-muted)]">{L(COPY.how.simulated)}</p>
              {reduced ? null : (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--lp-line-strong)] px-4 text-[0.88rem] font-semibold hover:bg-[var(--lp-card-solid)]"
                >
                  {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
                  {paused ? L(COPY.how.play) : L(COPY.how.pause)}
                </button>
              )}
            </div>
          </div>
          {COPY.how.steps.map((_, i) => (
            <Tabs.Content key={i} value={String(i)} forceMount={i === step ? true : undefined} className="min-h-[27rem] rounded-[28px] p-4 outline-offset-4 sm:min-h-[29rem] sm:p-8" tabIndex={-1}>
              <AnimatePresence mode="wait">
                {i === step ? (
                  <motion.div
                    key={step}
                    className="h-full"
                    initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -12, filter: 'blur(8px)' }}
                    transition={{ duration: 0.5, ease: EASE }}
                  >
                    <Visual />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    </section>
  )
}
