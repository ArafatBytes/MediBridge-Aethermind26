import { ArrowRight, Maximize2, Minus, Plus, Sparkles } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { Button } from '@/components/ui/Button'
import type { HealthRecord } from '@/data/types'
import { useElementWidth } from '@/hooks/useElementWidth'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { daysBetween, toISODate } from '@/lib/dates'
import { useRecordText } from '@/features/records/recordText'

const PAD = 56
const MIN_GAP = 96 // keeps date labels from colliding
const MONTH_WEIGHT = 34 // extra room per log-month, so long gaps still read as long
const HEIGHT = 352 // room under the axis for the date and, on a record just added, its badge at 200% text
const AXIS_Y = 256
const ZOOMS = [1, 1.4, 1.96, 2.74]
const LAND_DELAY = 0.9 // seconds: a record just added lands after the others have sprung in

interface Props {
  records: HealthRecord[]
  /** e.g. "আব্বার" / "Abba's", for the accessible group name */
  ownerPossessive: string
  /** A record just added on the Add-record screen: it lands last, with a badge (TL-06). */
  newId?: string | null
}

/**
 * Figure 1, live: shape-coded records along a time-aware axis with dashed arcs
 * between linked records (TL-06–10). Hover or focus shows a summary; click opens
 * the full record. Buttons and arrow keys work as well as the mouse (WCAG 2.5.7).
 */
export function HorizontalTimeline({ records, ownerPossessive, newId }: Props) {
  const { typeLabel, shortDate, monthYear, describe, L, t } = useRecordText()
  const navigate = useNavigate()
  const reduced = useReducedMotionConfig()
  const now = useNow()
  const scrollRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>())
  const containerWidth = useElementWidth(scrollRef)
  const [zoomIndex, setZoomIndex] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(null)
  const todayISO = toISODate(now)

  // A record just added lands here: bring the canvas into view so its node and arc are seen (TL-06).
  useEffect(() => {
    if (newId) scrollRef.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }, [newId, reduced])

  // Time-aware spacing: every gap is a fixed minimum (so labels never collide)
  // plus a time part that grows with the months between records. "Show
  // everything" squeezes the time part first, so the whole story fits.
  const layout = useMemo(() => {
    const timePart = (from: string, to: string) => MONTH_WEIGHT * Math.log1p(Math.max(0, daysBetween(from, to)) / 30)
    const gaps = records.slice(1).map((r, i) => ({ fixed: MIN_GAP, time: timePart(records[i].date, r.date) }))
    const last = records.at(-1)
    if (last) gaps.push({ fixed: MIN_GAP * 0.7, time: timePart(last.date, todayISO) })

    const fixedTotal = gaps.reduce((sum, g) => sum + g.fixed, 0)
    const timeTotal = gaps.reduce((sum, g) => sum + g.time, 0)
    const available = Math.max(containerWidth - PAD * 2, 200)
    let fixedK = 1
    let timeK = 1
    if (fixedTotal + timeTotal <= available) {
      fixedK = timeK = available / Math.max(fixedTotal + timeTotal, 1) // stretch to fill
    } else if (fixedTotal <= available) {
      timeK = (available - fixedTotal) / Math.max(timeTotal, 1) // squeeze time first
    } else {
      timeK = 0
      fixedK = Math.max(0.72, available / fixedTotal) // very long histories scroll
    }
    const zoom = ZOOMS[zoomIndex]
    const positions = [PAD]
    gaps.forEach((g) => positions.push(positions[positions.length - 1] + (g.fixed * fixedK + g.time * timeK) * zoom))
    const xs = positions.slice(0, records.length)
    const todayX = positions[positions.length - 1]
    return { xs, todayX, width: Math.max(containerWidth, todayX + PAD) }
  }, [records, containerWidth, zoomIndex, todayISO])

  const indexById = useMemo(() => new Map(records.map((r, i) => [r.id, i])), [records])

  // Story mode: the active record plus everything it led to or followed (TL-08).
  const related = useMemo(() => {
    if (!activeId) return null
    const set = new Set([activeId])
    const active = records.find((r) => r.id === activeId)
    active?.ledTo?.forEach((id) => set.add(id))
    records.forEach((r) => r.ledTo?.includes(activeId) && set.add(r.id))
    return set
  }, [activeId, records])

  const arcs = records.flatMap((r) =>
    (r.ledTo ?? [])
      .filter((target) => indexById.has(target))
      .map((target) => ({ from: r.id, to: target, x1: layout.xs[indexById.get(r.id)!], x2: layout.xs[indexById.get(target)!] })),
  )

  // With nothing pointed at, the latest record is featured, which also teaches the interaction. Not
  // when one has just been added: the card would cover its arc, and the badge and toast already say it.
  const landed = newId != null && indexById.has(newId)
  const active = activeId ? records[indexById.get(activeId) ?? -1] : landed ? undefined : records.at(-1)
  const featured = !activeId
  const activeX = active ? layout.xs[indexById.get(active.id)!] : 0
  const CARD_W = Math.min(300, layout.width - 16)
  const cardLeft = Math.min(Math.max(activeX - CARD_W / 2, 8), layout.width - CARD_W - 8)

  const focusNode = (index: number) => {
    const record = records[(index + records.length) % records.length]
    nodeRefs.current.get(record.id)?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const moves: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: records.length - 1 }
    if (event.key in moves) {
      event.preventDefault()
      focusNode(moves[event.key])
    }
  }

  const linkText = (record: HealthRecord) => {
    const lines: string[] = []
    record.ledTo?.forEach((id) => {
      const target = records.find((r) => r.id === id)
      if (target) lines.push(t('timeline.ledTo', { type: typeLabel(target.type), date: shortDate(target.date) }))
    })
    records
      .filter((r) => r.ledTo?.includes(record.id))
      .forEach((source) => lines.push(t('timeline.cameFrom', { type: typeLabel(source.type), date: shortDate(source.date) })))
    return lines
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p id="timeline-hint" className="max-w-prose text-sm text-muted">
          {t('timeline.hint')}
        </p>
        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            className="size-10 px-0"
            aria-label={t('timeline.zoomOut')}
            disabled={zoomIndex === 0}
            onClick={() => setZoomIndex((z) => Math.max(0, z - 1))}
          >
            <Minus aria-hidden />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="size-10 px-0"
            aria-label={t('timeline.zoomIn')}
            disabled={zoomIndex === ZOOMS.length - 1}
            onClick={() => setZoomIndex((z) => Math.min(ZOOMS.length - 1, z + 1))}
          >
            <Plus aria-hidden />
          </Button>
          <Button variant="ghost" size="sm" disabled={zoomIndex === 0} onClick={() => setZoomIndex(0)}>
            <Maximize2 aria-hidden />
            {t('timeline.fit')}
          </Button>
        </div>
      </div>

      <div ref={scrollRef} className="lp-dots relative overflow-x-auto overflow-y-hidden rounded-[20px] bg-surface-2/70 [scrollbar-width:thin]">
        <div
          role="group"
          aria-label={t('timeline.canvasLabel', { of: ownerPossessive })}
          aria-describedby="timeline-hint"
          className="relative"
          style={{ width: layout.width, height: HEIGHT }}
          onMouseLeave={() => setActiveId(null)}
        >
          <svg width={layout.width} height={HEIGHT} className="absolute inset-0" aria-hidden>
            <line x1={PAD / 2} x2={layout.todayX} y1={AXIS_Y} y2={AXIS_Y} stroke="var(--mb-line)" strokeWidth={3} strokeLinecap="round" />
            {/* today marker */}
            <line
              x1={layout.todayX}
              x2={layout.todayX}
              y1={AXIS_Y - 22}
              y2={AXIS_Y + 22}
              stroke="var(--mb-accent)"
              strokeWidth={2.5}
              strokeDasharray="4 4"
            />
            <text x={layout.todayX} y={AXIS_Y + 44} textAnchor="middle" className="fill-accent-strong text-[13px] font-bold">
              {t('timeline.today')}
            </text>
            {arcs.map((arc, i) => {
              const lift = Math.min(96, 42 + Math.abs(arc.x2 - arc.x1) * 0.28)
              const inChain = related?.has(arc.from) && related?.has(arc.to)
              return (
                <motion.path
                  key={`${arc.from}-${arc.to}`}
                  d={`M ${arc.x1} ${AXIS_Y - 18} C ${arc.x1} ${AXIS_Y - lift}, ${arc.x2} ${AXIS_Y - lift}, ${arc.x2} ${AXIS_Y - 18}`}
                  fill="none"
                  stroke={inChain ? 'var(--mb-accent)' : 'var(--mb-linked)'}
                  strokeWidth={inChain ? 2.75 : 2}
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  className={cn('transition-[stroke,opacity] duration-200', inChain && 'mb-march')}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: related && !inChain ? 0.25 : 1 }}
                  // The arc to a record just added draws once its node has landed.
                  transition={{ delay: related ? 0 : arc.to === newId ? LAND_DELAY + 0.5 : 0.5 + i * 0.12, duration: 0.4 }}
                />
              )
            })}
          </svg>

          {records.map((record, i) => {
            const x = layout.xs[i]
            const dimmed = related && !related.has(record.id)
            const isActive = record.id === activeId
            const isNew = record.id === newId
            const label = `${describe(record)} ${linkText(record).join('. ')}`
            return (
              <div key={record.id}>
                {isNew && (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute size-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-soft ring-2 ring-accent/60 transition-opacity',
                      dimmed && 'opacity-30',
                    )}
                    style={{ left: x, top: AXIS_Y }}
                  >
                    {/* three soft ripples, then still (WCAG 2.2.2) */}
                    {!reduced && (
                      <motion.span
                        className="absolute inset-0 rounded-full border-2 border-accent"
                        initial={{ opacity: 0, scale: 1 }}
                        animate={{ opacity: [0, 0.7, 0], scale: [1, 1.5, 1.9] }}
                        transition={{ duration: 1.2, delay: LAND_DELAY + 0.2, repeat: 2 }}
                      />
                    )}
                  </span>
                )}
                <motion.button
                  ref={(el) => {
                    if (el) nodeRefs.current.set(record.id, el)
                    else nodeRefs.current.delete(record.id)
                  }}
                  type="button"
                  aria-label={isNew ? t('add.timeline.justAddedLabel', { rest: label }) : label}
                  className="absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-opacity duration-200"
                  style={{ left: x, top: AXIS_Y, opacity: dimmed ? 0.3 : 1 }}
                  initial={{ scale: 0 }}
                  animate={{ scale: isActive ? 1.18 : 1 }}
                  transition={
                    isNew && !activeId
                      ? { type: 'spring', stiffness: 260, damping: 11, delay: LAND_DELAY }
                      : { type: 'spring', stiffness: 380, damping: 22, delay: activeId ? 0 : 0.08 * i }
                  }
                  onMouseEnter={() => setActiveId(record.id)}
                  onFocus={() => setActiveId(record.id)}
                  onBlur={() => setActiveId(null)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  onClick={() => navigate(`/records/${record.id}`)}
                >
                  <RecordGlyph type={record.type} size={30} halo selected={isActive} />
                </motion.button>
                <span
                  className={cn(
                    'pointer-events-none absolute flex -translate-x-1/2 flex-col items-center gap-0.5 whitespace-nowrap text-[0.8rem] leading-none transition-opacity',
                    isActive ? 'font-bold text-ink' : 'text-muted',
                    dimmed && 'opacity-40',
                  )}
                  style={{ left: x, top: AXIS_Y + 34 }}
                  aria-hidden
                >
                  {monthYear(record.date)}
                  {isNew && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-1.5 py-0.5 text-[0.7rem] font-bold text-accent-strong">
                      <Sparkles className="size-[1em]" />
                      {t('add.timeline.newBadge')}
                    </span>
                  )}
                </span>
              </div>
            )
          })}

          {active && (
            <motion.div
              key={active.id}
              role="tooltip"
              aria-hidden={featured}
              // Under reduced motion it is simply there: it re-mounts for every record pointed at, and a fade is still motion.
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: featured ? 0.7 : 0 }}
              className={cn(
                'pointer-events-none absolute z-10 rounded-lg border-theme bg-surface p-3.5 text-left',
                featured ? 'border-[var(--lp-line)] shadow-2' : 'border-[var(--lp-ink)]/20 shadow-3',
              )}
              style={{ left: cardLeft, width: CARD_W, bottom: HEIGHT - AXIS_Y + 34 }}
            >
              {featured && (
                <p className="mb-1.5 inline-flex rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-strong">
                  {t('timeline.latest')}
                </p>
              )}
              <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                <RecordGlyph type={active.type} size={16} />
                {typeLabel(active.type)} · {shortDate(active.date)}
              </p>
              <p className="mt-1 font-bold leading-snug text-ink">{L(active.title)}</p>
              <p className="mt-1 text-sm leading-snug">{L(active.summary)}</p>
              <p className="mt-1 text-xs text-muted">{L(active.place)}</p>
              {linkText(active).map((line) => (
                <p key={line} className="mt-1.5 text-xs font-semibold text-accent-strong">
                  {line}
                </p>
              ))}
              <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-brand-strong">
                {t('timeline.clickHint')}
                <ArrowRight className="size-3.5" aria-hidden />
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
