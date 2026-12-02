import { ArrowRight, CircleAlert, CircleCheck, Clock, Info, Moon, Plus, RotateCcw, Sun, Sunrise } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { DoelBadge } from '@/components/brand/Doel'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip, type ChipProps } from '@/components/ui/Chip'
import { TickButton } from '@/components/ui/TickButton'
import { useDoseActions } from '@/data/hooks'
import type { DoseEvent, DoseSlot, DoseSlotId, Medicine, Person } from '@/data/types'
import { parsePattern } from '@/features/records/recordText'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { toISODate } from '@/lib/dates'
import { formatNumber } from '@/lib/format'
import { formatClock } from '@/lib/time'
import { AdherenceRing } from './AdherenceRing'
import { nextDose, weekTally } from './doses'

// Where each part of the day sits in a "1+0+1" pattern, and its picture (EX-03).
const PART: Record<DoseSlotId, { index: number; Icon: typeof Sun; cls: string }> = {
  morning: { index: 0, Icon: Sunrise, cls: 'bg-accent-soft text-accent-strong' },
  noon: { index: 1, Icon: Sun, cls: 'bg-accent-soft text-accent-strong' },
  night: { index: 2, Icon: Moon, cls: 'bg-info-soft text-info' },
}

/** As many tablets as to take, drawn large for someone who cannot read the number (AX-08). */
function Tablets({ count }: { count: number }) {
  return (
    <span aria-hidden className="grid w-12 shrink-0 justify-items-center gap-1.5 text-rx">
      {Array.from({ length: Math.floor(count) }, (_, i) => (
        <svg key={i} viewBox="0 0 40 20" className="h-5 w-10">
          <rect x="1" y="1" width="38" height="18" rx="9" fill="currentColor" />
          <line x1="20" y1="3" x2="20" y2="17" stroke="var(--mb-surface-2)" strokeWidth="2.2" />
        </svg>
      ))}
      {count % 1 !== 0 && (
        <svg viewBox="0 0 20 20" className="size-5">
          <path d="M10 1 A9 9 0 0 0 10 19 Z" fill="currentColor" />
        </svg>
      )}
    </span>
  )
}

/** Where the dose stands, as an icon and words (AX-02). His own phone says "not ticked", never "missed". */
function StatusChip({ status }: { status?: DoseEvent['status'] }) {
  const { t } = useTranslation()
  const chips: Record<DoseEvent['status'], { tone: ChipProps['tone']; Icon: typeof Clock; label: string }> = {
    taken: { tone: 'brand', Icon: CircleCheck, label: t('dose.status.taken') },
    missed: { tone: 'neutral', Icon: CircleAlert, label: t('persona.med.notTicked') },
    due: { tone: 'accent', Icon: Clock, label: t('dose.status.due') },
    upcoming: { tone: 'neutral', Icon: Clock, label: t('persona.med.notYet') },
  }
  const { tone, Icon, label } = chips[status ?? 'upcoming']
  return (
    <Chip tone={tone} className="leading-[1.7]">
      <Icon aria-hidden />
      {label}
    </Chip>
  )
}

function WeekRing({ taken, total }: { taken: number; total: number }) {
  const { t } = useTranslation()
  const lang = useLang()
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {/* The sentence beside the ring says the same thing, so the ring itself stays out of the reading order. */}
      <span aria-hidden>
        <AdherenceRing taken={taken} total={total} size="5rem" />
      </span>
      <p className="min-w-0 flex-[1_1_10rem] text-start font-semibold leading-snug">
        {t('home.adherenceLabel', { taken: formatNumber(taken, lang), total: formatNumber(total, lang) })}
      </p>
    </div>
  )
}

interface MedicinesViewProps {
  viewer: Person
  /** Whose doses these are: the viewer, or the person they look after. */
  subject: Person
  /** Who sees the tick on their own dashboard (FC-02). */
  carer?: Person
  slots: DoseSlot[]
  events: DoseEvent[]
  medicines: Map<string, Medicine>
}

/** One job on the screen: the next dose that is not ticked yet, and the big tick (MED-04, signature moment 5). */
export function MedicinesView({ viewer, subject, carer, slots, events, medicines }: MedicinesViewProps) {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const now = useNow()
  const reduced = useReducedMotionConfig()
  const { tick, untick } = useDoseActions()
  // The dose just ticked stays on screen with its confirmation and Undo, instead of jumping to the next one.
  const [ticked, setTicked] = useState<{ slot: DoseSlotId; at: string } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const tickRef = useRef<HTMLButtonElement>(null)

  const own = viewer.id === subject.id
  const today = toISODate(now)
  // The tick shows at once, before the data layer confirms it (plan §5.5, row 5).
  const seen = ticked
    ? events.map((e) => (e.date === today && e.slot === ticked.slot ? { ...e, status: 'taken' as const } : e))
    : events
  const pick = nextDose(slots, seen, today)
  const current = ticked ? slots.find((s) => s.id === ticked.slot) : pick?.slot
  const next = ticked ? pick?.slot : undefined
  const status = ticked ? 'taken' : pick?.status
  // The same week as Rima's ring, so both phones show the same number (MED-05, FC-02).
  const { taken, total } = weekTally(seen, today)
  const eyebrow = own ? t('persona.simple.medicines') : t('persona.med.eyebrowTheirs', { of: L(subject.forms.possessive) })

  if (!current) {
    const none = slots.length === 0
    return (
      <>
        <PageHeader
          eyebrow={eyebrow}
          title={
            <>
              {t(none ? 'persona.med.none' : 'persona.med.allDone')}{' '}
              <em className="lp-italic">{t(none ? 'persona.med.noneEm' : 'persona.med.allDoneEm')}</em>
            </>
          }
        />
        <Card className="flex flex-col items-center gap-5 p-6 text-center sm:p-8">
          <DoelBadge interactive pose={none ? 'idle' : 'happy'} size={132} />
          <p className="max-w-md text-[1.15rem] leading-relaxed">{t(none ? 'persona.med.noneBody' : 'persona.med.allDoneBody')}</p>
          {none ? (
            <Button asChild>
              <Link to="/add">
                <Plus aria-hidden />
                {t('persona.med.addRx')}
              </Link>
            </Button>
          ) : (
            <div className="w-full border-t border-[var(--lp-line)] pt-5">
              <WeekRing taken={taken} total={total} />
            </div>
          )}
        </Card>
      </>
    )
  }

  const part = PART[current.id]
  const list = current.medicineIds.map((id) => medicines.get(id)).filter((m): m is Medicine => !!m)

  const take = () => {
    const d = new Date()
    const at = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    setTicked({ slot: current.id, at })
    // A short buzz where the phone supports it (Android).
    navigator.vibrate?.(60)
    void tick(subject.id, today, current.id, at)
  }
  // Wait for the data layer, so the screen does not flash the next dose in between.
  const undo = async () => {
    await untick(subject.id, today, current.id)
    setTicked(null)
    tickRef.current?.focus()
  }
  const showNext = () => {
    setTicked(null)
    cardRef.current?.focus()
  }

  return (
    <>
      <PageHeader
        companion={ticked ? 'happy' : 'listening'}
        eyebrow={eyebrow}
        title={
          <>
            {t(`persona.med.title.${current.id}`)} <em className="lp-italic">{t('persona.med.titleEm')}</em>
          </>
        }
      />

      {/* "See the next dose" moves focus here, to the top of the new dose. */}
      <div ref={cardRef} tabIndex={-1} className="rounded-lg outline-none">
        {/* Side by side from tablets up. On a phone the tick comes straight after the time, so the one
            action of the screen is in view without scrolling past the list (plan §5.4). */}
        <Card className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-6 p-5 sm:p-7 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:grid-rows-[auto_1fr]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 md:col-start-1">
            <span className={cn('grid size-16 shrink-0 place-items-center rounded-[20px]', part.cls)}>
              <part.Icon className="size-9" aria-hidden />
            </span>
            <div className="min-w-0 flex-[1_1_9rem]">
              <p className="tabular lp-display text-[calc(2.2rem*var(--lp-damp))] leading-tight">{formatClock(current.time, lang)}</p>
              <p className="text-muted">{t('dose.medicines', { n: formatNumber(list.length, lang) })}</p>
            </div>
            <StatusChip status={status} />
          </div>

          <div className="flex flex-col items-center gap-4 text-center md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
            {status === 'missed' && (
              <p className="flex items-start gap-2.5 rounded-[20px] bg-surface-2 p-4 text-start leading-relaxed">
                <Info className="mt-1 size-5 shrink-0 text-muted" aria-hidden />
                {own
                  ? t('persona.med.missedMine', { name: carer ? L(carer.shortName) : '' })
                  : t('persona.med.missedTheirs', { name: L(subject.shortName) })}
              </p>
            )}

            {status === 'upcoming' ? (
              // Not time yet: no tick to press, so nobody logs, or takes, a dose hours early.
              <p className="flex flex-col items-center gap-3 p-2 text-[1.15rem] font-semibold leading-snug">
                <span
                  aria-hidden
                  className="grid size-32 place-items-center rounded-full border-4 border-dashed border-[var(--lp-line-strong)] text-muted"
                >
                  <Clock className="size-14" />
                </span>
                <span className="tabular">{t('persona.med.comeBack', { time: formatClock(current.time, lang) })}</span>
              </p>
            ) : (
              // Once ticked it cannot be pressed again by a second tap; Undo is the way back.
              <TickButton ref={tickRef} pressed={!!ticked} aria-disabled={!!ticked} onClick={ticked ? undefined : take}>
                {own ? t('persona.med.take') : t('persona.med.takeFor', { name: L(subject.shortName) })}
              </TickButton>
            )}

            <p role="status" className="text-[1.15rem] font-semibold leading-snug text-brand-strong empty:hidden">
              {ticked && (
                <>
                  <span className="tabular">{t('persona.med.taken', { time: formatClock(ticked.at, lang) })}</span>
                  {own && carer ? <> {t('persona.med.carerSees', { name: L(carer.shortName) })}</> : null}
                </>
              )}
            </p>

            {ticked && (
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="secondary" onClick={undo}>
                  <RotateCcw aria-hidden />
                  {t('family.undo')}
                </Button>
                {next && (
                  <Button onClick={showNext}>
                    {t('persona.med.next')}
                    <ArrowRight aria-hidden />
                  </Button>
                )}
              </div>
            )}

            <div className="mt-2 w-full border-t border-[var(--lp-line)] pt-5">
              <WeekRing taken={taken} total={total} />
            </div>
          </div>

          <motion.ul
            key={current.id}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-2 max-md:border-t max-md:border-[var(--lp-line)] max-md:pt-6 md:col-start-1"
          >
            {list.map((m) => {
              const count = parsePattern(m.pattern)[part.index]
              return (
                <li key={m.id} className="flex flex-wrap items-center gap-3.5 rounded-[20px] bg-surface-2 px-3.5 py-3">
                  <Tablets count={count} />
                  {/* At 200% text on a narrow phone the words move under the tablets instead of squeezing beside them. */}
                  <div className="min-w-0 flex-[1_1_10rem] [overflow-wrap:anywhere]">
                    <p className="flex flex-wrap items-baseline gap-x-3">
                      <span lang="en" className="text-[calc(1.5rem*var(--lp-damp))] font-semibold leading-tight">
                        {m.brand}
                      </span>
                      <span className="tabular font-semibold text-muted">
                        {t('schedule.count', { n: formatNumber(count, lang) })} · {t(`detail.food.${m.food}`)}
                      </span>
                    </p>
                    <p className="mt-0.5 leading-snug">{L(m.purpose)}</p>
                  </div>
                </li>
              )
            })}
          </motion.ul>
        </Card>
      </div>

      {ticked && !next && (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="flex flex-wrap items-center gap-5 rounded-lg bg-brand-soft p-5 sm:p-6"
        >
          <DoelBadge interactive pose="happy" size={88} />
          <div className="min-w-0 flex-[1_1_14rem]">
            <p className="text-[1.25rem] font-semibold leading-snug text-brand-strong">{t('persona.simple.medicinesDone')}</p>
            <p className="mt-1">{t('persona.med.allDoneBody')}</p>
          </div>
        </motion.div>
      )}
    </>
  )
}
