import {
  ArrowRight,
  Box,
  Link2,
  Maximize2,
  Minimize2,
  Minus,
  MousePointerClick,
  Pause,
  Plus,
  RotateCw,
  Scan,
  Sparkles,
} from 'lucide-react'
import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { LinkedArcGlyph, RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { Button } from '@/components/ui/Button'
import type { HealthRecord, RecordType } from '@/data/types'
import { useElementWidth } from '@/hooks/useElementWidth'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { toISODate } from '@/lib/dates'
import { formatNumber } from '@/lib/format'
import { useRecordText } from '@/features/records/recordText'
import { useSettings } from '@/state/settings'
import { buildGraph, storyOf } from './graph/model'
import { stagePalette, stageStyle } from './graph/palette'
import type { GraphController } from './graph/scene'

const TYPES: RecordType[] = ['rx', 'lab', 'stay', 'vax']

interface Props {
  records: HealthRecord[]
  /** e.g. "আব্বার" / "Abba's", for the accessible group name */
  ownerPossessive: string
  /** A record just added on the Add-record screen: it lands last, with a badge (TL-06). */
  newId?: string | null
  /** No usable WebGL: the page shows the list instead. */
  onUnavailable: () => void
}

interface StageButtonProps {
  label: string
  icon: ReactNode
  onClick: () => void
  /** Shows the words too, where there is room. */
  text?: boolean
}

function StageButton({ label, icon, onClick, text }: StageButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-full border border-[var(--lp-line-strong)] bg-[var(--lp-card)] px-2.5 text-sm font-semibold text-ink shadow-1 backdrop-blur-md transition-colors hover:bg-surface [&_svg]:size-4"
    >
      {icon}
      {text && <span className="hidden pe-1 lg:inline">{label}</span>}
    </button>
  )
}

/**
 * Figure 1 as a 3D graph: shape-coded records in date order, each in a bubble with the medicines and
 * results it holds, dashed arcs where one record led to another, and thin threads that follow one
 * medicine from record to record (TL-06–10). Every record is also a real button, so the keyboard, a
 * screen reader and a tap all do what the mouse does (WCAG 2.1.1, 2.5.7).
 */
export function TimelineGraph({ records, ownerPossessive, newId, onUnavailable }: Props) {
  const { typeLabel, shortDate, longDate, monthYear, describe, L, lang, t } = useRecordText()
  const reduced = !!useReducedMotionConfig()
  const theme = useSettings((s) => s.theme)
  const todayISO = toISODate(useNow())
  const shell = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const controller = useRef<GraphController | null>(null)
  const drawn = useRef(false)
  const fallback = useRef(onUnavailable)
  const [ready, setReady] = useState(false)
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [spinning, setSpinning] = useState(false)
  const [full, setFull] = useState(false)
  const width = useElementWidth(stage)
  const upright = width > 0 && width < 620

  const model = useMemo(() => buildGraph(records, todayISO, upright), [records, todayISO, upright])
  const palette = stagePalette(theme)
  const picked = model.nodes.find((n) => n.id === pickedId)
  const litId = hoverId ?? picked?.id ?? null
  const story = useMemo(() => (litId ? storyOf(model.links, litId) : null), [litId, model.links])
  // The panel follows the pointer or the keyboard (TL-09), then the chosen record. With neither, the
  // latest record is featured, which also teaches what a tap does.
  const hovered = model.nodes.find((n) => n.id === hoverId)
  const featured = hovered ?? picked ?? model.nodes.find((n) => n.id === newId) ?? model.nodes[model.nodes.length - 1]

  useEffect(() => {
    fallback.current = onUnavailable
  })

  useEffect(() => {
    let gone = false
    import('./graph/scene')
      .then(({ mountGraph }) => {
        if (gone || !stage.current) return
        controller.current = mountGraph(stage.current, {
          onHover: setHoverId,
          onPick: setPickedId,
        })
        setReady(true)
      })
      .catch(() => {
        if (!gone) fallback.current()
      })
    return () => {
      gone = true
      controller.current?.dispose()
      controller.current = null
      drawn.current = false
    }
  }, [])

  useEffect(() => {
    controller.current?.configure({ reduced, spinning, wheelZoom: full })
  }, [ready, reduced, spinning, full])

  useEffect(() => {
    if (!ready || !width) return
    controller.current?.setModel(model, palette, newId ?? null, drawn.current)
    drawn.current = true
    // Only whether it has a width matters here; the scene follows its own size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, width > 0, model, palette, newId])

  useEffect(() => {
    controller.current?.pick(picked?.id ?? null)
    controller.current?.light(litId)
  }, [ready, picked?.id, litId, model])

  // New words or sizes mean the labels have to be placed again.
  useEffect(() => {
    controller.current?.redraw()
  })

  // A record just added lands here: bring the stage into view so its node and arc are seen (TL-06).
  useEffect(() => {
    if (newId) stage.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }, [newId, reduced])

  // Full screen covers the page, so the page behind stops scrolling.
  useEffect(() => {
    if (!full) return
    const { style } = document.documentElement
    const before = style.overflow
    style.overflow = 'hidden'
    return () => {
      style.overflow = before
    }
  }, [full])

  const onShellKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && (full || picked)) {
      event.stopPropagation()
      if (picked) setPickedId(null)
      else setFull(false)
    }
    if (event.key === 'Tab' && full && shell.current) {
      const stops = [...shell.current.querySelectorAll<HTMLElement>('button, a[href]')]
      const first = stops[0]
      const final = stops[stops.length - 1]
      if (document.activeElement === (event.shiftKey ? first : final)) {
        event.preventDefault()
        ;(event.shiftKey ? final : first).focus()
      }
    }
  }

  const onNodeKey = (event: KeyboardEvent, index: number) => {
    const end = model.nodes.length - 1
    const older = Math.max(0, index - 1)
    const newer = Math.min(end, index + 1)
    const moves: Record<string, number> = {
      ArrowRight: newer,
      ArrowLeft: older,
      ArrowUp: upright ? newer : older,
      ArrowDown: upright ? older : newer,
      Home: 0,
      End: end,
    }
    if (event.key in moves) {
      event.preventDefault()
      const id = model.nodes[moves[event.key]].id
      stage.current?.querySelector<HTMLElement>(`[data-label="${id}"]`)?.focus({ preventScroll: true })
    }
  }

  const linked = featured
    ? [
        ...model.links.filter((l) => l.to === featured.id).map((l) => ({ id: l.from, key: 'timeline.cameFrom' as const })),
        ...model.links.filter((l) => l.from === featured.id).map((l) => ({ id: l.to, key: 'timeline.ledTo' as const })),
      ]
    : []
  const canvasLabel = t('timeline.canvasLabel', { of: ownerPossessive })

  return (
    <div
      ref={shell}
      data-graph-full={full || undefined}
      role={full ? 'dialog' : undefined}
      aria-modal={full || undefined}
      aria-label={full ? canvasLabel : undefined}
      onKeyDown={onShellKey}
      style={stageStyle(palette)}
      className={cn(
        'isolate flex flex-col overflow-hidden text-ink',
        full ? 'fixed inset-0 z-[80] lg:flex-row' : 'relative rounded-[22px] border-theme border-[var(--lp-line-strong)]',
      )}
    >
      <div
        className={cn(
          'relative min-w-0',
          full ? 'min-h-0 flex-1' : upright ? 'h-[min(40rem,78svh)] min-h-[440px]' : 'h-[500px]',
        )}
      >
        <div
          ref={stage}
          role="group"
          aria-label={canvasLabel}
          aria-describedby="timeline-hint"
          className="absolute inset-0 overflow-hidden"
        >
          {!ready && (
            <p role="status" className="absolute inset-0 grid place-items-center text-sm text-muted">
              {t('app.loading')}
            </p>
          )}
          <div
            className={cn(
              'pointer-events-none absolute inset-0 select-none transition-opacity duration-500',
              !ready && 'opacity-0',
            )}
          >
            {model.nodes.map((node, i) => {
              const isNew = node.id === newId
              // Starts with the words on the button, so voice control can use them (WCAG 2.5.3).
              const label = `${monthYear(node.record.date)} ${t(`timeline.short.${node.type}`)}. ${describe(node.record)}`
              return (
                <button
                  key={node.id}
                  data-label={node.id}
                  type="button"
                  aria-pressed={node.id === picked?.id}
                  aria-label={isNew ? t('add.timeline.justAddedLabel', { rest: label }) : label}
                  onClick={() => setPickedId(node.id === picked?.id ? null : node.id)}
                  onMouseEnter={() => setHoverId(node.id)}
                  onMouseLeave={() => setHoverId(null)}
                  onFocus={(e) => {
                    if (!e.currentTarget.matches(':focus-visible')) return
                    setHoverId(node.id)
                    controller.current?.follow(node.id)
                  }}
                  onBlur={() => setHoverId(null)}
                  onKeyDown={(e) => onNodeKey(e, i)}
                  className={cn(
                    'pointer-events-auto absolute left-0 top-0 cursor-pointer rounded-[10px] border px-2 py-1 text-center leading-tight transition-[opacity,background-color,border-color] duration-200',
                    node.id === litId
                      ? 'border-[var(--lp-ink)] bg-surface shadow-2'
                      : 'border-[var(--lp-line-strong)] bg-[color-mix(in_oklab,var(--mb-surface)_88%,transparent)] shadow-1 hover:border-[var(--lp-ink)]/40',
                    story && !story.has(node.id) && 'opacity-35',
                  )}
                >
                  <span className="flex items-center justify-center gap-1.5 whitespace-nowrap text-[0.78rem] font-semibold">
                    <RecordGlyph type={node.type} size={11} />
                    {monthYear(node.record.date)}
                  </span>{' '}
                  <span className="block whitespace-nowrap text-[0.7rem] text-muted">{t(`timeline.short.${node.type}`)}</span>
                  {isNew && (
                    <span className="mx-auto mt-0.5 flex w-fit items-center gap-1 rounded-full bg-accent-soft px-1.5 py-0.5 text-[0.68rem] font-bold text-accent-strong">
                      <Sparkles className="size-[1em]" aria-hidden />
                      {t('add.timeline.newBadge')}
                    </span>
                  )}
                </button>
              )
            })}
            {/* What is inside the chosen record, beside its dots. The panel below says the same in words. */}
            {picked?.items.map((item) => (
              <span
                key={item.id}
                data-label={item.id}
                aria-hidden
                className={cn(
                  'absolute left-0 top-0 max-w-[8rem] truncate rounded-md bg-[color-mix(in_oklab,var(--mb-surface)_90%,transparent)] px-1.5 text-[0.7rem] font-medium leading-[1.6]',
                  item.flagged && 'text-[color:var(--stage-flag)]',
                )}
              >
                {L(item.label)}
              </span>
            ))}
            <span
              data-label="today"
              aria-hidden
              className="absolute left-0 top-0 whitespace-nowrap text-[0.78rem] font-bold text-accent-strong"
            >
              {t('timeline.today')}
            </span>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
          <p className="inline-flex min-h-10 items-center gap-2 rounded-[20px] border border-[var(--lp-line-strong)] bg-[var(--lp-card)] px-3 py-1 text-[0.78rem] font-semibold shadow-1 backdrop-blur-md">
            <Box className="size-3.5 shrink-0 text-brand" aria-hidden />
            {t('timeline.counts', {
              n: formatNumber(records.length, lang),
              links: formatNumber(model.links.length, lang),
            })}
          </p>
          <div className="pointer-events-auto flex shrink-0 gap-1.5">
            {!reduced && (
              <StageButton
                text
                label={t(spinning ? 'timeline.stopSpin' : 'timeline.spin')}
                icon={spinning ? <Pause aria-hidden /> : <RotateCw aria-hidden />}
                onClick={() => setSpinning(!spinning)}
              />
            )}
            <StageButton
              text
              label={t(full ? 'timeline.exitFull' : 'timeline.full')}
              icon={full ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
              onClick={() => setFull(!full)}
            />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-end justify-between gap-3">
          <p
            id="timeline-hint"
            className="flex min-w-0 items-center gap-2 rounded-[18px] border border-[var(--lp-line)] bg-[var(--lp-card)] px-3 py-1.5 text-[0.75rem] leading-snug text-muted backdrop-blur-md"
          >
            <MousePointerClick className="size-3.5 shrink-0" aria-hidden />
            <span>
              {t('timeline.hint')}
              <span className="sr-only"> {t('timeline.hintKeys')}</span>
            </span>
          </p>
          <div className="pointer-events-auto flex shrink-0 gap-1.5">
            <StageButton
              label={t('timeline.zoomOut')}
              icon={<Minus aria-hidden />}
              onClick={() => controller.current?.zoomBy(1.25)}
            />
            <StageButton
              label={t('timeline.zoomIn')}
              icon={<Plus aria-hidden />}
              onClick={() => controller.current?.zoomBy(0.8)}
            />
            <StageButton
              label={t('timeline.fit')}
              icon={<Scan aria-hidden />}
              onClick={() => {
                setPickedId(null)
                setSpinning(false)
                controller.current?.reset()
              }}
            />
          </div>
        </div>
      </div>

      <div
        className={cn(
          'flex flex-col border-t border-[var(--lp-line-strong)] bg-[color-mix(in_oklab,var(--mb-surface)_86%,transparent)]',
          full && 'max-h-[42svh] overflow-y-auto lg:max-h-none lg:w-[23rem] lg:border-l lg:border-t-0',
        )}
      >
        {featured && (
          <section
            // Each record's button already reads its whole summary; only a choice is announced here.
            aria-live={picked && !hovered ? 'polite' : 'off'}
            aria-label={t('timeline.details')}
            className={cn('grid content-start gap-4 p-4 sm:p-5', !full && 'min-h-[13.5rem] md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-10')}
          >
            <div className="min-w-0">
              <p className="lp-eyebrow">{t(featured === picked ? 'timeline.chosen' : featured === model.nodes.at(-1) ? 'timeline.latest' : 'timeline.details')}</p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-muted">
                <RecordGlyph type={featured.type} size={16} />
                <span>
                  {typeLabel(featured.type)} · <time dateTime={featured.record.date}>{longDate(featured.record.date)}</time>
                </span>
              </p>
              <h3 className="mt-1 text-lg font-semibold leading-snug">{L(featured.record.title)}</h3>
              <p className="mt-1 text-[0.95rem] leading-relaxed">{L(featured.record.summary)}</p>
              <p className="mt-1 text-sm text-muted">{L(featured.record.place)}</p>
            </div>
            <div className={cn('flex flex-col items-start gap-4', !full && 'md:max-w-[19rem]')}>
              {linked.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-muted">{t('timeline.connected')}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {linked.map(({ id, key }) => {
                      const other = model.nodes.find((n) => n.id === id)!.record
                      return (
                        <li key={key + id}>
                          <button
                            type="button"
                            onClick={() => setPickedId(id)}
                            className="inline-flex min-h-10 items-center gap-2 rounded-[20px] border border-[var(--lp-line-strong)] bg-surface px-3 py-1.5 text-start text-sm font-semibold transition-colors hover:bg-surface-2"
                          >
                            <Link2 className="size-4 shrink-0 text-accent" aria-hidden />
                            {t(key, { type: typeLabel(other.type), date: shortDate(other.date) })}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
              <Button asChild className="min-h-11">
                <Link to={`/records/${featured.id}`}>
                  {t('timeline.open')}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            </div>
          </section>
        )}
        {/* legend, as in Figure 1 */}
        <div className={cn('border-t border-[var(--lp-line)] px-4 py-3 sm:px-5', full && 'lg:mt-auto')}>
          <p className="sr-only">{t('timeline.legend')}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.82rem]">
            {TYPES.map((type) => (
              <li key={type} className="flex items-center gap-2">
                <RecordGlyph type={type} size={14} />
                {typeLabel(type)}
              </li>
            ))}
            <li className="flex items-center gap-2">
              <LinkedArcGlyph size={24} />
              {t('record.linked')}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-px w-5 shrink-0" style={{ background: palette.record.rx }} />
              {t('timeline.sameMedicine')}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3.5 shrink-0 rounded-full border-2 border-brand/40 bg-brand/10" />
              {t('timeline.bubble')}
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
