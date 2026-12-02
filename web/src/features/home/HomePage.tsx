import { ArrowRight, CircleCheck, Clock, Droplet, HeartHandshake, Moon, Phone, Plus, Sun, TriangleAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate } from 'react-router'
import { Doel } from '@/components/brand/Doel'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { TimelineIcon } from '@/components/glyphs/TimelineIcon'
import { PageHeader } from '@/components/layout/PageHeader'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { useDoseEvents, useDoseSlots, usePeople, useVaccinesDue, useViewerId } from '@/data/hooks'
import type { DoseEvent, DoseSlot, Person, VaccineDue } from '@/data/types'
import { PERSONA_HOME } from '@/features/persona/personas'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { daysAgo, daysBetween, toISODate } from '@/lib/dates'
import { formatDate, formatNumber } from '@/lib/format'
import { dayPart, formatClock } from '@/lib/time'
import { useSettings } from '@/state/settings'
import { AdherenceRing } from './AdherenceRing'
import { weekTally } from './doses'
import { Reveal } from './Reveal'
import { SimpleHome } from './SimpleHome'
import { WhySheet } from './WhySheet'

function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="lp-display lp-h3">
      {children}
    </h2>
  )
}

/** Status shown with an icon and words, never colour alone (AX-02). */
function DoseStatus({ event }: { event?: DoseEvent }) {
  const { t } = useTranslation()
  const lang = useLang()
  if (!event) return null
  const map = {
    taken: { Icon: CircleCheck, cls: 'bg-brand-soft text-brand-strong' },
    missed: { Icon: TriangleAlert, cls: 'bg-danger-soft text-danger' },
    due: { Icon: Clock, cls: 'bg-accent-soft text-accent-strong' },
    upcoming: { Icon: Clock, cls: 'bg-surface text-muted ring-1 ring-[var(--lp-line-strong)]' },
  }[event.status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold', map.cls)}>
      <map.Icon className="size-[1.1em] shrink-0" aria-hidden />
      {t(`dose.status.${event.status}`)}
      {event.takenAt && <span className="font-normal opacity-80">· {formatClock(event.takenAt, lang)}</span>}
    </span>
  )
}

function SlotRow({ slot, event }: { slot: DoseSlot; event?: DoseEvent }) {
  const { t } = useTranslation()
  const lang = useLang()
  const SlotIcon = slot.id === 'night' ? Moon : Sun
  return (
    <li className="flex items-center gap-3 rounded-[18px] bg-surface-2 p-3">
      <span
        className={cn(
          'grid size-12 shrink-0 place-items-center rounded-[14px]',
          slot.id === 'night' ? 'bg-info-soft text-info' : 'bg-accent-soft text-accent-strong',
        )}
      >
        <SlotIcon className="size-5" aria-hidden />
      </span>
      {/* The status sits on the right when there is room and drops below on narrow phones. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <div className="min-w-0">
          <p className="font-semibold leading-snug">
            {t(`dose.slot.${slot.id}`)}
            <span className="tabular font-normal text-muted"> · {formatClock(slot.time, lang, { withPeriod: false })}</span>
          </p>
          <p className="text-sm text-muted">{t('dose.medicines', { n: formatNumber(slot.medicineIds.length, lang) })}</p>
        </div>
        <DoseStatus event={event} />
      </div>
    </li>
  )
}

function DoseCard({ person, slots, events }: { person: Person; slots: DoseSlot[]; events: DoseEvent[] }) {
  const { t } = useTranslation()
  const L = useLocalized()
  const now = useNow()
  const today = toISODate(now)
  const { taken, total } = weekTally(events, today)

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <PersonAvatar person={person} size={52} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[1.3rem] font-semibold leading-snug">{L(person.shortName)}</h3>
          <p className="text-sm text-muted">
            {L(person.name)} · {L(person.city)}
          </p>
        </div>
        <div className="flex flex-col items-center gap-1">
          <AdherenceRing taken={taken} total={total} size={80} />
          <span className="text-xs font-semibold text-muted">{t('home.thisWeek')}</span>
        </div>
      </div>
      <p className="lp-eyebrow mt-5">{t('home.dosesToday')}</p>
      <ul className="mt-3 space-y-2">
        {slots.map((slot) => (
          <SlotRow key={slot.id} slot={slot} event={events.find((e) => e.date === today && e.slot === slot.id)} />
        ))}
      </ul>
      <Button asChild variant="secondary" size="sm" className="mt-4">
        <Link to="/family">
          {t('home.seeFamily')}
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </Card>
  )
}

function VaccineCard({ person, due }: { person: Person; due: VaccineDue }) {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const now = useNow()
  const days = daysBetween(toISODate(now), due.dueDate)
  return (
    <Card className="flex items-center gap-4 p-5">
      <span className="grid size-14 shrink-0 place-items-center rounded-[18px] bg-vax-soft">
        <RecordGlyph type="vax" size={28} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-semibold text-muted">
          <PersonAvatar person={person} size={22} />
          {L(person.shortName)} · {t('home.nextVaccine')}
        </p>
        <p className="mt-0.5 font-semibold leading-snug">{L(due.name)}</p>
        <p className="text-sm text-muted">{formatDate(due.dueDate, lang, { day: 'numeric', month: 'long' })}</p>
      </div>
      <p className="shrink-0 text-center leading-none">
        <span className="lp-display block text-[2.4rem] text-vax tabular">{formatNumber(days, lang)}</span>
        <span className="mt-1 block text-xs font-semibold text-muted">{t('home.daysLeft')}</span>
      </p>
    </Card>
  )
}

function MissedDoseAlert({ person }: { person: Person }) {
  const { t } = useTranslation()
  const L = useLocalized()
  return (
    <div
      role="alert"
      className="relative overflow-hidden rounded-lg border-theme border-danger/25 bg-surface p-5 shadow-2 sm:p-6"
      style={{ backgroundImage: 'linear-gradient(105deg, var(--mb-danger-soft), transparent 70%)' }}
    >
      <div className="flex flex-wrap items-center gap-4">
        <span className="lp-pulse grid size-12 [animation-iteration-count:3] shrink-0 place-items-center rounded-[16px] bg-danger text-surface">
          <TriangleAlert className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-[1_1_16rem]">
          <p className="text-[1.15rem] font-semibold leading-snug text-danger">{t('home.missedTitle', { of: L(person.forms.possessive) })}</p>
          <p className="mt-0.5 text-ink">{t('home.missedBody')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="danger" onClick={() => toast({ title: t('home.callToast'), tone: 'neutral' })}>
            <Phone aria-hidden />
            {t('home.call', { to: L(person.forms.objective) })}
          </Button>
          <Button asChild variant="secondary">
            <Link to="/family">{t('home.seeFamily')}</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

function ReminderCard({ onWhy }: { onWhy: () => void }) {
  const { t } = useTranslation()
  return (
    <Card className="p-5 sm:p-6">
      <span className="grid size-11 place-items-center rounded-full bg-brand-soft text-brand-strong">
        <HeartHandshake className="size-5" aria-hidden />
      </span>
      <h2 className="mt-4 text-[1.15rem] font-semibold leading-snug">{t('home.reminderTitle')}</h2>
      <p className="mt-1.5 text-muted">{t('home.reminderBody')}</p>
      <Button variant="secondary" size="sm" className="mt-4" onClick={onWhy} aria-haspopup="dialog">
        {t('home.why')}
      </Button>
    </Card>
  )
}

/** Doel's tip on a dark card, like the landing page's closing section. */
function DoelTip() {
  const { t } = useTranslation()
  return (
    <div className="relative overflow-hidden rounded-lg bg-[#0b1717] p-5 text-white shadow-3 sm:p-6">
      <span aria-hidden className="absolute -left-16 -top-16 size-56 rounded-full bg-[#0f766e] opacity-60 blur-[60px]" />
      <span aria-hidden className="absolute -bottom-20 -right-10 size-56 rounded-full bg-[#b45309] opacity-45 blur-[60px]" />
      <div className="relative flex items-start gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-white/95">
          <Doel pose="happy" size={48} />
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold leading-snug">{t('home.tipTitle')}</h2>
          <p className="mt-1.5 text-white/85">{t('home.tip')}</p>
          <p className="mt-2 text-sm text-white/65">{t('home.tipNote')}</p>
        </div>
      </div>
    </div>
  )
}

function QuickAction({ to, icon, title, hint }: { to: string; icon: ReactNode; title: string; hint: string }) {
  return (
    <Link
      to={to}
      className="group flex flex-col gap-6 rounded-lg border-theme border-[var(--lp-line)] bg-surface p-5 shadow-1 transition-[box-shadow,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:shadow-2"
    >
      <span className="flex items-start justify-between">
        <span className="grid size-12 place-items-center rounded-[16px] bg-[var(--lp-pill)] text-[var(--lp-on-pill)] [&_svg]:size-6">{icon}</span>
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-full border border-[var(--lp-line-strong)] text-muted transition-all duration-300 group-hover:-rotate-45 group-hover:border-transparent group-hover:bg-brand group-hover:text-on-brand"
        >
          <ArrowRight className="size-4" />
        </span>
      </span>
      <span>
        <span className="block text-[1.1rem] font-semibold leading-snug">{title}</span>
        <span className="mt-0.5 block text-sm text-muted">{hint}</span>
      </span>
    </Link>
  )
}

function HomeSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      <Skeleton className="h-72 rounded-lg" />
      <Skeleton className="h-28 rounded-lg" />
    </div>
  )
}

/** Rima's day at a glance, for herself and the family she looks after. */
function CarerHome() {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const now = useNow()
  const [whyOpen, setWhyOpen] = useState(false)

  const people = usePeople()
  const abbaSlots = useDoseSlots('abba')
  const abbaEvents = useDoseEvents('abba')
  const ayraVaccines = useVaccinesDue('ayra')

  const byId = Object.fromEntries((people.data ?? []).map((p) => [p.id, p]))
  const { rima, abba, ayra } = byId as Record<string, Person | undefined>
  const events = abbaEvents.data ?? []
  const missedLastNight = events.some((e) => e.date === daysAgo(1, now) && e.slot === 'night' && e.status === 'missed')
  const loading = people.isPending || abbaSlots.isPending || abbaEvents.isPending || ayraVaccines.isPending
  const nextVaccine = ayraVaccines.data?.[0]

  return (
    <div className="space-y-10">
      <Reveal index={0}>
        <PageHeader
          companion="welcome"
          eyebrow={formatDate(now, lang, { weekday: 'long', day: 'numeric', month: 'long' })}
          title={
            <>
              {t(`home.greeting.${dayPart(now)}`)}
              {rima && (
                <>
                  , <em className="lp-italic">{L(rima.shortName)}</em>
                </>
              )}
            </>
          }
          sub={t('home.sub')}
        />
      </Reveal>

      {missedLastNight && abba && (
        <Reveal index={1}>
          <MissedDoseAlert person={abba} />
        </Reveal>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <section aria-labelledby="family-today" className="space-y-4">
          <SectionTitle id="family-today">{t('home.familyToday')}</SectionTitle>
          {loading ? (
            <HomeSkeleton />
          ) : (
            <>
              {abba && (
                <Reveal index={2}>
                  <DoseCard person={abba} slots={abbaSlots.data ?? []} events={events} />
                </Reveal>
              )}
              {ayra && nextVaccine && (
                <Reveal index={3}>
                  <VaccineCard person={ayra} due={nextVaccine} />
                </Reveal>
              )}
            </>
          )}
        </section>

        <div className="space-y-4 lg:pt-[calc(2.6rem*var(--lp-damp)+1rem)]">
          <Reveal index={3}>
            <ReminderCard onWhy={() => setWhyOpen(true)} />
          </Reveal>
          <Reveal index={4}>
            <DoelTip />
          </Reveal>
        </div>
      </div>

      <section aria-labelledby="quick-actions" className="space-y-4">
        <SectionTitle id="quick-actions">{t('home.quick')}</SectionTitle>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-4">
          <Reveal index={5}>
            <QuickAction to="/add" icon={<Plus />} title={t('home.quickAdd')} hint={t('home.quickAddHint')} />
          </Reveal>
          <Reveal index={6}>
            <QuickAction to="/blood/request" icon={<Droplet />} title={t('home.quickBlood')} hint={t('home.quickBloodHint')} />
          </Reveal>
          <Reveal index={7}>
            <QuickAction
              to="/timeline"
              icon={<TimelineIcon />}
              title={t('home.quickTimeline', { of: abba ? L(abba.forms.possessive) : '' })}
              hint={t('home.quickTimelineHint')}
            />
          </Reveal>
        </div>
      </section>

      <WhySheet open={whyOpen} onOpenChange={setWhyOpen} relative={abba} />
    </div>
  )
}

/**
 * Home follows the persona (plan §5.10): Shahed and Nabila start on their own
 * screens, Abba's phone and Simple Mode get the four big tiles (AX-05, SUP-04),
 * and Rima keeps her carer's day (SUP-05).
 */
export function HomePage() {
  const viewerId = useViewerId()
  const simpleMode = useSettings((s) => s.simpleMode)
  if (PERSONA_HOME[viewerId] !== '/home') return <Navigate to={PERSONA_HOME[viewerId]} replace />
  return simpleMode || viewerId === 'abba' ? <SimpleHome /> : <CarerHome />
}
