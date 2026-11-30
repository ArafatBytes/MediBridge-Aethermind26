import { ArrowRight, CircleCheck, Clock, Droplet, HeartHandshake, Moon, Phone, Plus, Sun, Syringe, TriangleAlert } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { DoelBadge } from '@/components/brand/Doel'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { TimelineIcon } from '@/components/glyphs/TimelineIcon'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { useDoseEvents, useDoseSlots, usePeople, useVaccinesDue } from '@/data/hooks'
import type { DoseEvent, DoseSlot, Person, VaccineDue } from '@/data/types'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { daysAgo, daysBetween, toISODate } from '@/lib/dates'
import { formatDate, formatNumber } from '@/lib/format'
import { dayPart, formatClock } from '@/lib/time'
import { AdherenceRing } from './AdherenceRing'
import { WhySheet } from './WhySheet'

const rise = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.05 * i, duration: 0.4, ease: [0.2, 0, 0, 1] as const } }),
}

function Reveal({ index, children, className }: { index: number; children: ReactNode; className?: string }) {
  return (
    <motion.div variants={rise} initial="hidden" animate="show" custom={index} className={className}>
      {children}
    </motion.div>
  )
}

/** Status shown with an icon and words, never colour alone (AX-02). */
function DoseStatus({ event }: { event?: DoseEvent }) {
  const { t } = useTranslation()
  const lang = useLang()
  if (!event) return null
  const map = {
    taken: { Icon: CircleCheck, cls: 'text-brand-strong' },
    missed: { Icon: TriangleAlert, cls: 'text-danger' },
    due: { Icon: Clock, cls: 'text-accent-strong' },
    upcoming: { Icon: Clock, cls: 'text-muted' },
  }[event.status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm font-semibold', map.cls)}>
      <map.Icon className="size-[1.15em] shrink-0" aria-hidden />
      {t(`dose.status.${event.status}`)}
      {event.takenAt && <span className="font-normal text-muted">· {formatClock(event.takenAt, lang)}</span>}
    </span>
  )
}

function SlotRow({ slot, event }: { slot: DoseSlot; event?: DoseEvent }) {
  const { t } = useTranslation()
  const lang = useLang()
  const SlotIcon = slot.id === 'night' ? Moon : Sun
  return (
    <li className="flex items-center gap-3 py-3">
      <span
        className={cn(
          'grid size-11 shrink-0 place-items-center rounded-full',
          slot.id === 'night' ? 'bg-info-soft text-info' : 'bg-accent-soft text-accent-strong',
        )}
      >
        <SlotIcon className="size-5" aria-hidden />
      </span>
      {/* The status sits on the right when there is room and drops below on narrow phones. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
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
  const week = events.filter((e) => e.date !== today)
  const taken = week.filter((e) => e.status === 'taken').length

  return (
    <Card className="p-5">
      <div className="flex items-start gap-4">
        <PersonAvatar person={person} size={48} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold leading-snug">{L(person.shortName)}</h3>
          <p className="text-sm text-muted">
            {L(person.name)} · {L(person.city)}
          </p>
        </div>
        <AdherenceRing taken={taken} total={week.length} />
      </div>
      <p className="mt-4 text-sm font-semibold text-muted">{t('home.dosesToday')}</p>
      <ul className="divide-y divide-line-soft">
        {slots.map((slot) => (
          <SlotRow key={slot.id} slot={slot} event={events.find((e) => e.date === today && e.slot === slot.id)} />
        ))}
      </ul>
      <Button asChild variant="ghost" size="sm" className="-ml-2 mt-2">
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
      <PersonAvatar person={person} size={48} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-muted">
          {L(person.shortName)} · {t('home.nextVaccine')}
        </p>
        <p className="font-bold leading-snug">{L(due.name)}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <Syringe className="size-[1.1em]" aria-hidden />
          {t('home.inDays', { days: formatNumber(days, lang) })} ·{' '}
          {formatDate(due.dueDate, lang, { day: 'numeric', month: 'long' })}
        </p>
      </div>
      <RecordGlyph type="vax" size={26} />
    </Card>
  )
}

function MissedDoseAlert({ person }: { person: Person }) {
  const { t } = useTranslation()
  const L = useLocalized()
  return (
    <div role="alert" className="rounded-lg border-theme border-danger/30 bg-danger-soft p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-danger text-on-brand">
          <TriangleAlert className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold leading-snug text-danger">
            {t('home.missedTitle', { of: L(person.forms.possessive) })}
          </p>
          <p className="mt-1 text-ink">{t('home.missedBody')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="danger" size="sm" onClick={() => toast({ title: t('home.callToast'), tone: 'neutral' })}>
              <Phone aria-hidden />
              {t('home.call', { to: L(person.forms.objective) })}
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link to="/family">{t('home.seeFamily')}</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ReminderCard({ onWhy }: { onWhy: () => void }) {
  const { t } = useTranslation()
  return (
    <Card className="overflow-hidden">
      <div className="flex items-start gap-3 bg-brand-soft p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-brand-strong">
          <HeartHandshake className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="font-bold leading-snug text-brand-strong">{t('home.reminderTitle')}</h2>
          <p className="mt-1 text-ink">{t('home.reminderBody')}</p>
        </div>
      </div>
      <div className="px-5 py-3">
        <Button variant="ghost" size="sm" className="-ml-2" onClick={onWhy} aria-haspopup="dialog">
          {t('home.why')}
        </Button>
      </div>
    </Card>
  )
}

function DoelTip() {
  const { t } = useTranslation()
  return (
    <Card className="flex items-start gap-4 p-5">
      <DoelBadge size={64} pose="happy" />
      <div className="min-w-0">
        <h2 className="font-bold leading-snug text-brand-strong">{t('home.tipTitle')}</h2>
        <p className="mt-1">{t('home.tip')}</p>
        <p className="mt-2 text-sm text-muted">{t('home.tipNote')}</p>
      </div>
    </Card>
  )
}

function QuickAction({ to, icon, title, hint }: { to: string; icon: ReactNode; title: string; hint: string }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-lg border-theme border-line-soft bg-surface p-4 shadow-1 transition-[box-shadow,border-color] duration-200 hover:border-brand hover:shadow-2"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-md bg-brand-soft text-brand-strong [&_svg]:size-6">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold leading-snug">{title}</span>
        <span className="block text-sm text-muted">{hint}</span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
    </Link>
  )
}

function HomeSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      <Skeleton className="h-64" />
      <Skeleton className="h-24" />
    </div>
  )
}

/** Home: Rima's day at a glance, for herself and the family she looks after. */
export function HomePage() {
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
    <div className="space-y-8">
      <Reveal index={0}>
        <p className="font-semibold text-muted">
          {formatDate(now, lang, { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="font-display text-3xl font-bold text-brand-strong sm:text-4xl">
          {t(`home.greeting.${dayPart(now)}`)}
          {rima && `, ${L(rima.shortName)}`}
        </h1>
      </Reveal>

      {missedLastNight && abba && (
        <Reveal index={1}>
          <MissedDoseAlert person={abba} />
        </Reveal>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <section aria-labelledby="family-today" className="space-y-4">
          <h2 id="family-today" className="text-xl font-bold">
            {t('home.familyToday')}
          </h2>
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

        <div className="space-y-6">
          <Reveal index={2}>
            <ReminderCard onWhy={() => setWhyOpen(true)} />
          </Reveal>
          <Reveal index={3}>
            <DoelTip />
          </Reveal>
        </div>
      </div>

      <section aria-labelledby="quick-actions" className="space-y-4">
        <h2 id="quick-actions" className="text-xl font-bold">
          {t('home.quick')}
        </h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
          <QuickAction to="/add" icon={<Plus />} title={t('home.quickAdd')} hint={t('home.quickAddHint')} />
          <QuickAction to="/blood/request" icon={<Droplet />} title={t('home.quickBlood')} hint={t('home.quickBloodHint')} />
          <QuickAction
            to="/timeline"
            icon={<TimelineIcon />}
            title={t('home.quickTimeline', { of: abba ? L(abba.forms.possessive) : '' })}
            hint={t('home.quickTimelineHint')}
          />
        </div>
      </section>

      <WhySheet open={whyOpen} onOpenChange={setWhyOpen} relative={abba} />
    </div>
  )
}
