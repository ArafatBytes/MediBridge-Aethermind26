import { BadgeCheck, Check, Clock, Moon, RotateCcw, Sun, Sunrise, Utensils } from 'lucide-react'
import { AnimatePresence, LayoutGroup, motion, useReducedMotionConfig } from 'motion/react'
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Doel } from '@/components/brand/Doel'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { BLOOD_GROUPS, rankDonors } from '@/data/blood'
import { DONORS } from '@/data/mock/blood'
import { PEOPLE } from '@/data/mock/people'
import { RECORDS } from '@/data/mock/records'
import type { BloodGroup, HealthRecord, Localized } from '@/data/types'
import { useRecordText } from '@/features/records/recordText'
import { useElementWidth } from '@/hooks/useElementWidth'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { toISODate } from '@/lib/dates'
import { formatNumber } from '@/lib/format'
import { COPY } from './copy'
import { EASE, Reveal, SectionHeading } from './parts'

function BentoCard({
  tag,
  title,
  body,
  children,
  className,
  delay = 0,
}: {
  tag: Localized
  title: Localized
  body?: Localized
  children: ReactNode
  className?: string
  delay?: number
}) {
  const L = useLocalized()
  return (
    <Reveal delay={delay} className={cn('lp-card group/card flex flex-col overflow-hidden rounded-[28px] p-5 sm:p-7', className)}>
      <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--lp-line-strong)] px-3 py-1 text-[0.8rem] font-semibold text-[var(--lp-muted)]">
        {L(tag)}
      </p>
      <h3 className="mt-4 text-[1.45rem] leading-snug font-semibold tracking-[-0.01em] [&:lang(bn)]:tracking-normal">{L(title)}</h3>
      {body ? <p className="mt-2 text-[0.98rem] leading-relaxed text-[var(--lp-muted)]">{L(body)}</p> : null}
      <div className="mt-6 flex flex-1 flex-col">{children}</div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* Records bridge: a live, keyboard-friendly slice of Abba's timeline. */

const ABBA_RECORDS = RECORDS.filter((r) => r.personId === 'abba').sort((a, b) => a.date.localeCompare(b.date))
const BY_ID = new Map(ABBA_RECORDS.map((r) => [r.id, r]))

function chainOf(record: HealthRecord) {
  const ids = new Set<string>([record.id, ...(record.ledTo ?? [])])
  for (const r of ABBA_RECORDS) if (r.ledTo?.includes(record.id)) ids.add(r.id)
  return ids
}

function RecordsCard() {
  const { typeLabel, longDate, L, lang } = useRecordText()
  const reduced = useReducedMotionConfig()
  const ref = useRef<HTMLDivElement>(null)
  const width = useElementWidth(ref) || 640
  const [activeId, setActiveId] = useState('abba-2026-03-lab')
  const active = BY_ID.get(activeId) ?? ABBA_RECORDS[0]
  const chain = chainOf(active)

  const pad = 26
  const axisY = 124
  const step = (width - pad * 2) / (ABBA_RECORDS.length - 1)
  const xOf = (i: number) => pad + i * step
  const indexOf = new Map(ABBA_RECORDS.map((r, i) => [r.id, i]))
  const arcs = ABBA_RECORDS.flatMap((r) =>
    (r.ledTo ?? []).map((to) => {
      const a = xOf(indexOf.get(r.id) ?? 0)
      const b = xOf(indexOf.get(to) ?? 0)
      const lift = 34 + (b - a) * 0.22
      return { key: `${r.id}>${to}`, d: `M${a} ${axisY - 16} Q${(a + b) / 2} ${axisY - 16 - lift} ${b} ${axisY - 16}`, lit: chain.has(r.id) && chain.has(to) }
    }),
  )
  const years = [...new Set(ABBA_RECORDS.map((r) => r.date.slice(0, 4)))].map((y) => {
    const idx = ABBA_RECORDS.map((r, i) => (r.date.startsWith(y) ? i : -1)).filter((i) => i >= 0)
    return { y, x: (xOf(idx[0]) + xOf(idx[idx.length - 1])) / 2 }
  })

  const move = (dir: number) => {
    const i = (indexOf.get(activeId) ?? 0) + dir
    const next = ABBA_RECORDS[Math.max(0, Math.min(ABBA_RECORDS.length - 1, i))]
    setActiveId(next.id)
    document.getElementById(`lp-node-${next.id}`)?.focus()
  }

  return (
    <BentoCard tag={COPY.bridges.records.tag} title={COPY.bridges.records.title} body={COPY.bridges.records.body} className="md:col-span-2 lg:col-span-4">
      <div className="lp-dots relative -mx-2 flex-1 rounded-[20px] bg-surface-2/60 px-2 pb-4 sm:-mx-3">
        <div ref={ref} className="relative h-[170px]" role="group" aria-label={L(COPY.float.timelineTitle)}>
          <svg width={width} height={170} className="absolute inset-0 overflow-visible" aria-hidden>
            <line x1={pad - 12} x2={width - pad + 12} y1={axisY} y2={axisY} stroke="var(--mb-line)" strokeWidth={2.5} strokeLinecap="round" />
            {arcs.map((arc) => (
              <motion.path
                key={arc.key}
                d={arc.d}
                fill="none"
                strokeLinecap="round"
                initial={false}
                animate={{ stroke: arc.lit ? 'var(--mb-accent)' : 'var(--mb-linked)', strokeWidth: arc.lit ? 2.6 : 1.6, opacity: arc.lit ? 1 : 0.55 }}
                className={arc.lit ? 'lp-march' : undefined}
                strokeDasharray={arc.lit ? undefined : '4 5'}
              />
            ))}
            {years.map(({ y, x }) => (
              <text key={y} x={x} y={axisY + 38} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--mb-muted)">
                {formatNumber(Number(y), lang, { useGrouping: false })}
              </text>
            ))}
          </svg>
          {ABBA_RECORDS.map((r, i) => {
            const isActive = r.id === activeId
            const inChain = chain.has(r.id)
            return (
              <motion.button
                key={r.id}
                id={`lp-node-${r.id}`}
                type="button"
                aria-pressed={isActive}
                aria-label={`${typeLabel(r.type)}, ${longDate(r.date)}: ${L(r.title)}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveId(r.id)}
                onMouseEnter={() => setActiveId(r.id)}
                onKeyDown={(e) => {
                  const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
                  if (!dir) return
                  e.preventDefault()
                  move(dir)
                }}
                className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
                style={{ left: xOf(i), top: axisY }}
                initial={reduced ? false : { scale: 0, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 + i * 0.07, type: 'spring', stiffness: 380, damping: 22 }}
                whileHover={reduced ? undefined : { scale: 1.15 }}
              >
                {isActive ? (
                  <motion.span layoutId="lp-node-halo" className="absolute inset-0 rounded-full bg-[var(--lp-card-solid)] shadow-[0_4px_14px_-4px_rgb(13_28_28/0.35)]" />
                ) : null}
                <span className={cn('relative transition-opacity', inChain ? 'opacity-100' : 'opacity-70')}>
                  <RecordGlyph type={r.type} size={isActive ? 26 : 22} halo selected={isActive} />
                </span>
              </motion.button>
            )
          })}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="mx-1 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[16px] bg-[var(--lp-card-solid)] p-3.5 shadow-[var(--lp-shadow)]"
            aria-live="polite"
          >
            <RecordGlyph type={active.type} size={24} />
            <span className="min-w-0 flex-[1_1_12rem]">
              <span className="block text-[0.82rem] font-semibold text-[var(--lp-muted)]">
                {typeLabel(active.type)} · {longDate(active.date)}
              </span>
              <span className="block font-semibold">{L(active.title)}</span>
            </span>
            {active.ledTo?.map((id) => {
              const to = BY_ID.get(id)
              return to ? (
                <span key={id} className="rounded-full bg-accent-soft px-3 py-1 text-[0.82rem] font-semibold text-accent-strong">
                  {L(COPY.bridges.records.led)}: {L(to.title)}
                </span>
              ) : null
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </BentoCard>
  )
}

/* ------------------------------------------------------------------ */

function ExplainCard() {
  const L = useLocalized()
  const [mode, setMode] = useState<'plain' | 'report'>('plain')
  return (
    <BentoCard tag={COPY.bridges.explain.tag} title={COPY.bridges.explain.title} className="lg:col-span-2" delay={0.08}>
      <div className="relative grid grid-cols-2 rounded-full bg-surface-2 p-1" role="group">
        {(['report', 'plain'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={cn('relative min-h-10 rounded-full px-3 text-[0.9rem] font-semibold transition-colors', mode === m ? 'text-[var(--lp-ink)]' : 'text-[var(--lp-muted)]')}
          >
            {mode === m ? (
              <motion.span layoutId="lp-explain-pill" className="absolute inset-0 rounded-full bg-[var(--lp-card-solid)] shadow-[0_1px_4px_rgb(13_28_28/0.14)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            ) : null}
            <span className="relative">{L(COPY.bridges.explain[m])}</span>
          </button>
        ))}
      </div>
      <div className="relative mt-4 min-h-[11rem] flex-1" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {mode === 'report' ? (
            <motion.div
              key="report"
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(6px)' }}
              className="h-full rounded-[18px] border border-dashed border-[var(--lp-line-strong)] bg-[#fbfaf6] p-4 font-mono text-[0.88rem] leading-relaxed text-[#2b3036] theme-dark:bg-surface-2 theme-dark:text-ink"
              lang="en"
            >
              {L(COPY.bridges.explain.reportText)}
            </motion.div>
          ) : (
            <motion.div
              key="plain"
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(6px)' }}
              className="flex h-full gap-3 rounded-[18px] bg-brand-soft p-4"
            >
              <Doel pose="speaking" size={52} className="shrink-0" />
              <p className="text-[1rem] leading-relaxed text-ink">{L(COPY.bridges.explain.plainText)}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-3 text-[0.85rem] font-medium text-accent-strong">{L(COPY.bridges.explain.note)}</p>
    </BentoCard>
  )
}

/* ------------------------------------------------------------------ */

function CareCard() {
  const L = useLocalized()
  const lang = useLang()
  const [taken, setTaken] = useState(false)
  const value = taken ? 13 : 12
  const r = 34
  const c = 2 * Math.PI * r
  const slots = [
    { Icon: Sunrise, n: 1, tone: 'bg-accent-soft text-accent-strong' },
    { Icon: Sun, n: 0, tone: 'bg-surface-2 text-muted' },
    { Icon: Moon, n: 1, tone: 'bg-info-soft text-info' },
  ]
  return (
    <BentoCard tag={COPY.bridges.care.tag} title={COPY.bridges.care.title} className="lg:col-span-2" delay={0.04}>
      <div className="rounded-[20px] bg-surface-2 p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-rx text-white">
            <svg viewBox="0 0 24 12" className="w-6" aria-hidden>
              <rect x="1" y="1" width="22" height="10" rx="5" fill="currentColor" />
              <line x1="12" y1="1" x2="12" y2="11" stroke="var(--mb-rx)" strokeWidth="1.6" />
            </svg>
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block font-semibold">{L(COPY.bridges.care.med)}</span>
            <span className="block text-[0.85rem] text-muted">{L(COPY.bridges.care.generic)}</span>
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2" aria-label={L(COPY.bridges.care.schedule)} role="img">
          {slots.map(({ Icon, n, tone }, i) => (
            <span key={i} className={cn('flex flex-col items-center gap-1 rounded-[14px] py-2.5', tone, n === 0 && 'opacity-60')}>
              <Icon aria-hidden className="size-5" />
              <span className="text-[0.95rem] font-bold tabular">{formatNumber(n, lang)}</span>
            </span>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[0.85rem] font-medium text-muted">
          <Utensils aria-hidden className="size-4" />
          {L(COPY.bridges.care.food)}
        </p>
      </div>
      <div className="mt-4 flex flex-1 items-center gap-4">
        <span className="relative grid size-[84px] shrink-0 place-items-center">
          <svg width={84} height={84} className="-rotate-90" aria-hidden>
            <circle cx={42} cy={42} r={r} fill="none" stroke="var(--mb-line-soft)" strokeWidth={8} />
            <motion.circle
              cx={42}
              cy={42}
              r={r}
              fill="none"
              stroke="var(--mb-brand)"
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={c}
              initial={false}
              animate={{ strokeDashoffset: c * (1 - value / 14) }}
              transition={{ duration: 0.8, ease: EASE }}
            />
          </svg>
          <span className="absolute text-center leading-none">
            <span className="block text-[1.15rem] font-bold tabular">
              {formatNumber(value, lang)}/{formatNumber(14, lang)}
            </span>
            <span className="mt-1 block text-[0.68rem] text-muted">{L(COPY.bridges.care.week)}</span>
          </span>
        </span>
        <div className="min-w-0 flex-1" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {taken ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-2">
                <p className="flex items-center gap-1.5 font-semibold text-brand-strong">
                  <Check aria-hidden className="size-5" strokeWidth={3} />
                  {L(COPY.bridges.care.marked)}
                </p>
                <button type="button" onClick={() => setTaken(false)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-1 text-[0.9rem] font-semibold text-muted underline-offset-4 hover:underline">
                  <RotateCcw aria-hidden className="size-4" />
                  {L(COPY.bridges.care.undo)}
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="mark"
                type="button"
                onClick={() => setTaken(true)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileTap={{ scale: 0.96 }}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-2 text-[0.95rem] font-semibold text-on-brand transition-colors hover:bg-brand-hover"
              >
                <Moon aria-hidden className="size-4" />
                {L(COPY.bridges.care.mark)}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </BentoCard>
  )
}

/* ------------------------------------------------------------------ */

function FamilyCard() {
  const L = useLocalized()
  const [who, setWho] = useState<'rima' | 'abba' | 'ayra'>('abba')
  const spots = {
    rima: { x: 50, y: 30 },
    abba: { x: 20, y: 76 },
    ayra: { x: 80, y: 76 },
  } as const
  return (
    <BentoCard tag={COPY.bridges.family.tag} title={COPY.bridges.family.title} className="lg:col-span-2" delay={0.08}>
      <div className="relative h-[210px] rounded-[20px] bg-surface-2">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          {(['abba', 'ayra'] as const).map((id) => (
            <motion.line
              key={id}
              x1={spots.rima.x}
              y1={spots.rima.y}
              x2={spots[id].x}
              y2={spots[id].y}
              vectorEffect="non-scaling-stroke"
              initial={false}
              animate={{ stroke: who === id || who === 'rima' ? 'var(--mb-brand)' : 'var(--mb-line)', strokeWidth: who === id || who === 'rima' ? 2.5 : 1.5 }}
              strokeDasharray="5 5"
              className={who === id || who === 'rima' ? 'lp-march' : undefined}
            />
          ))}
        </svg>
        {(['rima', 'abba', 'ayra'] as const).map((id) => {
          const p = PEOPLE[id]
          const on = who === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => setWho(id)}
              onMouseEnter={() => setWho(id)}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
              style={{ left: `${spots[id].x}%`, top: `${spots[id].y}%` }}
            >
              <motion.span
                animate={{ scale: on ? 1.08 : 1 }}
                className={cn(
                  'mb-avatar relative grid size-14 place-items-center rounded-full text-[1.2rem] font-bold ring-4 transition-shadow',
                  on ? 'ring-brand shadow-[0_10px_24px_-8px_rgb(11_94_94/0.55)]' : 'ring-[var(--lp-card-solid)]',
                )}
                style={{ '--avatar-hue': p.hue } as CSSProperties}
              >
                {L(p.shortName).slice(0, 1)}
                {id === 'abba' ? <span className="lp-pulse absolute -right-0.5 -top-0.5 size-3.5 rounded-full bg-danger ring-2 ring-[var(--lp-card-solid)]" /> : null}
              </motion.span>
              <span className="rounded-full bg-[var(--lp-card-solid)] px-2.5 py-0.5 text-[0.82rem] font-semibold shadow-sm">{L(p.shortName)}</span>
            </button>
          )
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={who}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="mt-4 rounded-[14px] border border-[var(--lp-line)] px-3.5 py-2.5 text-[0.92rem]"
          aria-live="polite"
        >
          <span className="font-semibold">{L(PEOPLE[who].name)}</span>
          <span className="text-[var(--lp-muted)]"> · {L(COPY.bridges.family.roles[who])}</span>
        </motion.p>
      </AnimatePresence>
    </BentoCard>
  )
}

/* ------------------------------------------------------------------ */

function BloodCard() {
  const L = useLocalized()
  const lang = useLang()
  const [group, setGroup] = useState<BloodGroup>('B+')
  const today = useMemo(() => toISODate(new Date()), [])
  const ranked = useMemo(() => rankDonors(DONORS, group, today).slice(0, 3), [group, today])
  return (
    <BentoCard tag={COPY.bridges.blood.tag} title={COPY.bridges.blood.title} className="lg:col-span-2" delay={0.12}>
      <p id="lp-blood-pick" className="text-[0.85rem] font-semibold text-[var(--lp-muted)]">
        {L(COPY.bridges.blood.pick)}
      </p>
      <div role="group" aria-labelledby="lp-blood-pick" className="mt-2 grid grid-cols-4 gap-1.5">
        {BLOOD_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g}
            onClick={() => setGroup(g)}
            lang="en"
            className={cn(
              'min-h-10 rounded-[12px] border text-[0.92rem] font-bold tabular transition-all',
              group === g ? 'border-danger bg-danger text-white shadow-[0_8px_18px_-8px_rgb(185_28_28/0.7)]' : 'border-[var(--lp-line-strong)] hover:border-danger/50',
            )}
          >
            {g.replace('-', '−')}
          </button>
        ))}
      </div>
      <LayoutGroup>
        <ul className="mt-4 flex-1 space-y-2" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            {ranked.length === 0 ? (
              <motion.li key="none" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-[14px] bg-surface-2 p-3 text-[0.9rem] text-muted">
                {L(COPY.bridges.blood.none)}
              </motion.li>
            ) : (
              ranked.map(({ donor, eligible, waitDays }) => (
                <motion.li
                  key={donor.id}
                  layout
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="flex items-center gap-2.5 rounded-[14px] bg-surface-2 p-2.5"
                >
                  <span className="mb-avatar grid size-9 shrink-0 place-items-center rounded-full text-[0.9rem] font-bold" style={{ '--avatar-hue': (donor.name.en.charCodeAt(0) * 37) % 360 } as CSSProperties}>
                    {L(donor.name).slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="flex items-center gap-1 truncate text-[0.92rem] font-semibold">
                      {L(donor.name)}
                      {donor.verified ? (
                        <>
                          <BadgeCheck aria-hidden className="size-4 shrink-0 text-brand" />
                          <span className="sr-only">{L(COPY.bridges.blood.verified)}</span>
                        </>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-[0.78rem] text-muted">
                      <span lang="en">{donor.bloodGroup.replace('-', '−')}</span> ·{' '}
                      {L(COPY.bridges.blood.km).replace('{{n}}', formatNumber(donor.distanceKm, lang))}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[0.75rem] font-semibold',
                      eligible ? 'bg-brand-soft text-brand-strong' : 'bg-surface text-muted',
                    )}
                  >
                    {eligible ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : <Clock aria-hidden className="size-3.5" />}
                    {eligible ? L(COPY.bridges.blood.ready) : L(COPY.bridges.blood.wait).replace('{{n}}', formatNumber(waitDays, lang))}
                  </span>
                </motion.li>
              ))
            )}
          </AnimatePresence>
        </ul>
      </LayoutGroup>
    </BentoCard>
  )
}

export function Bridges() {
  return (
    <section id="bridges" aria-labelledby="bridges-title" className="relative scroll-mt-24 px-4 pt-28 pb-12 sm:px-6 sm:pt-36">
      <SectionHeading id="bridges-title" eyebrow={COPY.bridges.eyebrow} title={COPY.bridges.title} sub={COPY.bridges.sub} />
      <div className="mx-auto mt-14 grid max-w-[76rem] gap-4 md:grid-cols-2 lg:grid-cols-6">
        <RecordsCard />
        <ExplainCard />
        <CareCard />
        <FamilyCard />
        <BloodCard />
      </div>
    </section>
  )
}
