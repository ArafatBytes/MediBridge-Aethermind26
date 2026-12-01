import {
  BadgeCheck,
  BellRing,
  Check,
  Clock,
  FileText,
  HeartHandshake,
  MapPin,
  MessageSquareWarning,
  Phone,
  RotateCcw,
  Share2,
  Syringe,
  TriangleAlert,
  UserPlus,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate } from 'react-router'
import { TimelineIcon } from '@/components/glyphs/TimelineIcon'
import familyScene from '@/assets/doel/family.webp'
import { PageHeader } from '@/components/layout/PageHeader'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { useDoseEvents, useDoseSlots, useFamily, usePeople, useRecords, useVaccinesDue } from '@/data/hooks'
import type { DoseEvent, DoseSlot, FamilyLink, Medicine, Person } from '@/data/types'
import { WhySheet } from '@/features/home/WhySheet'
import { AdherenceRing } from '@/features/home/AdherenceRing'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { daysAgo, daysBetween, toISODate } from '@/lib/dates'
import { formatDate, formatNumber, localizeDigits, parseISODate } from '@/lib/format'
import { formatClock } from '@/lib/time'

const EASE = [0.22, 1, 0.36, 1] as const
const GRACE_HOURS = 2

type CellStatus = DoseEvent['status'] | 'late'
type WeekDose = Omit<DoseEvent, 'status'> & { status: CellStatus }

function Rise({ i, children, className }: { i: number; children: ReactNode; className?: string }) {
  const reduced = useReducedMotionConfig()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ delay: i * 0.06, duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

function ageOf(birthISO: string, now: Date) {
  const b = parseISODate(birthISO)
  let months = (now.getFullYear() - b.getFullYear()) * 12 + now.getMonth() - b.getMonth()
  if (now.getDate() < b.getDate()) months -= 1
  return { y: Math.floor(months / 12), m: months % 12 }
}

function AgeText({ person }: { person: Person }) {
  const { t } = useTranslation()
  const lang = useLang()
  const now = useNow()
  const { y, m } = ageOf(person.birthDate, now)
  return y >= 3
    ? t('family.ageYears', { y: formatNumber(y, lang) })
    : t('family.age', { y: formatNumber(y, lang), m: formatNumber(m, lang) })
}

function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.82rem] font-semibold [&_svg]:size-[1.05em]',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* FC-03 · The missed-dose alert, with the trail that led to it.       */

function MissedAlert({
  person,
  slot,
  medicines,
  resolved,
  onLate,
  onUndo,
  takenOf,
}: {
  person: Person
  slot: DoseSlot
  medicines: string
  resolved: boolean
  onLate: () => void
  onUndo: () => void
  takenOf: { n: number; total: number }
}) {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const [h, m] = slot.time.split(':').map(Number)
  const graceEnd = `${String(h + GRACE_HOURS).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  const trail = [
    { Icon: BellRing, time: slot.time, text: t('family.trailReminder', { of: L(person.forms.possessive) }) },
    { Icon: Clock, time: graceEnd, text: t('family.trailGrace') },
    { Icon: MessageSquareWarning, time: graceEnd, text: t('family.trailAlert') },
  ]

  return (
    <AnimatePresence mode="wait" initial={false}>
      {resolved ? (
        <motion.div
          key="resolved"
          role="status"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="flex flex-wrap items-center gap-4 rounded-lg border-theme border-brand/25 bg-brand-soft p-5 sm:p-6"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-brand text-on-brand">
            <Check className="size-6" strokeWidth={3} aria-hidden />
          </span>
          <div className="min-w-0 flex-[1_1_16rem]">
            <p className="text-[1.1rem] font-semibold text-brand-strong">{t('family.lateDone')}</p>
            <p className="text-ink">
              {t('family.lateBody', { n: formatNumber(takenOf.n, lang), total: formatNumber(takenOf.total, lang) })}
            </p>
          </div>
          <Button variant="secondary" onClick={onUndo}>
            <RotateCcw aria-hidden />
            {t('family.undo')}
          </Button>
        </motion.div>
      ) : (
        <motion.div
          key="alert"
          role="alert"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          className="overflow-hidden rounded-lg border-theme border-danger/25 bg-surface shadow-2"
          style={{ backgroundImage: 'linear-gradient(105deg, var(--mb-danger-soft), transparent 65%)' }}
        >
          <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div>
              <div className="flex items-start gap-4">
                <span className="lp-pulse grid size-12 shrink-0 place-items-center rounded-[16px] bg-danger text-surface [animation-iteration-count:3]">
                  <TriangleAlert className="size-6" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[1.2rem] font-semibold leading-snug text-danger">
                    {t('home.missedTitle', { of: L(person.forms.possessive) })}
                  </p>
                  <p className="mt-1 text-ink">{t('home.missedBody')}</p>
                  <p className="mt-1 text-sm text-muted">{t('family.meds', { list: medicines })}</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="danger" onClick={() => toast({ title: t('home.callToast'), tone: 'neutral' })}>
                  <Phone aria-hidden />
                  {t('home.call', { to: L(person.forms.objective) })}
                </Button>
                <Button variant="secondary" onClick={onLate}>
                  <Check aria-hidden />
                  {t('family.late')}
                </Button>
              </div>
            </div>
            <div className="rounded-[20px] bg-surface/80 p-4 ring-1 ring-[var(--lp-line)]">
              <p className="lp-eyebrow">{t('family.trailTitle')}</p>
              <ol className="relative mt-3 space-y-3 before:absolute before:bottom-3 before:left-[1.05rem] before:top-3 before:w-px before:bg-[var(--lp-line-strong)]">
                {trail.map(({ Icon, time, text }, i) => (
                  <li key={i} className="relative flex items-start gap-3">
                    <span
                      className={cn(
                        'relative grid size-[2.1rem] shrink-0 place-items-center rounded-full ring-4 ring-surface',
                        i === 2 ? 'bg-danger text-surface' : 'bg-surface-2 text-muted',
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="pt-1 text-[0.95rem] leading-snug">
                      <span className="tabular font-semibold">{formatClock(time, lang)}</span> · {text}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ */
/* FC-02 · "Did they take it?": the week as a table of shapes and words. */

const CELL: Record<CellStatus, { Icon: typeof Check; cls: string }> = {
  taken: { Icon: Check, cls: 'bg-brand-soft text-brand-strong' },
  late: { Icon: Clock, cls: 'bg-brand-soft text-brand-strong ring-2 ring-inset ring-brand/40 ring-dashed' },
  missed: { Icon: TriangleAlert, cls: 'bg-danger-soft text-danger ring-2 ring-inset ring-danger/40' },
  due: { Icon: Clock, cls: 'bg-accent-soft text-accent-strong ring-2 ring-inset ring-accent/50' },
  upcoming: { Icon: Clock, cls: 'border-2 border-dashed border-[var(--lp-line-strong)] text-muted' },
}

function DoseWeek({ person, slots, events }: { person: Person; slots: DoseSlot[]; events: WeekDose[] }) {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const now = useNow()
  const today = toISODate(now)
  const dates = [...new Set(events.map((e) => e.date))].sort()
  return (
    <div
      className="-mx-1 overflow-x-auto rounded-[12px] px-1 pb-1"
      role="region"
      // A scrollable region must be reachable by keyboard (WCAG 2.1.1, axe scrollable-region-focusable).
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={t('family.gridCaption', { of: L(person.forms.possessive) })}
    >
      <table className="w-full min-w-[22rem] border-separate border-spacing-1.5 text-center">
        <caption className="sr-only">{t('family.gridCaption', { of: L(person.forms.possessive) })}</caption>
        <thead>
          <tr>
            <td />
            {dates.map((d) => (
              <th key={d} scope="col" className={cn('px-0.5 text-[0.78rem] font-semibold', d === today ? 'text-ink' : 'text-muted')}>
                {d === today ? t('family.today') : formatDate(d, lang, { weekday: 'short' })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {slots.map((slot) => (
            <tr key={slot.id}>
              <th scope="row" className="pe-1 text-start text-[0.85rem] font-semibold">
                {t(`dose.slot.${slot.id}`)}
              </th>
              {dates.map((d) => {
                const e = events.find((x) => x.date === d && x.slot === slot.id)
                if (!e) return <td key={d} />
                const c = CELL[e.status]
                return (
                  <td key={d}>
                    <span
                      className={cn('mx-auto grid size-9 place-items-center rounded-[12px]', c.cls)}
                      title={t(`family.status.${e.status}`)}
                    >
                      <c.Icon className="size-4" strokeWidth={2.6} aria-hidden />
                      <span className="sr-only">
                        {formatDate(d, lang, { weekday: 'long', day: 'numeric', month: 'long' })}: {t(`family.status.${e.status}`)}
                      </span>
                    </span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.82rem] text-muted" aria-hidden>
        {(['taken', 'late', 'missed', 'due'] as const).map((s) => {
          const c = CELL[s]
          return (
            <li key={s} className="flex items-center gap-1.5">
              <span className={cn('grid size-5 place-items-center rounded-[6px]', c.cls)}>
                <c.Icon className="size-3" strokeWidth={2.6} />
              </span>
              {t(`family.status.${s}`)}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */

function MemberHeader({ person, link, extra }: { person: Person; link: FamilyLink; extra?: ReactNode }) {
  const { t } = useTranslation()
  const L = useLocalized()
  return (
    <div className="flex items-start gap-4">
      <PersonAvatar person={person} size={56} />
      <div className="min-w-0 flex-1">
        <h3 className="text-[1.35rem] font-semibold leading-snug">{L(person.shortName)}</h3>
        <p className="text-sm text-muted">
          {L(person.name)} · <AgeText person={person} />
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Pill
            className={
              link.role === 'self'
                ? 'bg-[var(--lp-pill)] text-[var(--lp-on-pill)]'
                : 'bg-surface-2 text-ink ring-1 ring-[var(--lp-line-strong)]'
            }
          >
            {L(link.relation)}
          </Pill>
          {link.role === 'self' ? null : <Pill className="bg-brand-soft text-brand-strong">{t(`family.access.${link.access}`)}</Pill>}
          {extra}
        </div>
      </div>
    </div>
  )
}

function CardLink({ to, icon, children }: { to: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Button asChild variant="secondary" size="sm">
      <Link to={to}>
        {icon}
        {children}
      </Link>
    </Button>
  )
}

/** Screen 3 · The family dashboard (FC-01–07, HR-07). */
export function FamilyPage() {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const now = useNow()
  const family = useFamily()
  const people = usePeople()
  const slotsQ = useDoseSlots('abba')
  const eventsQ = useDoseEvents('abba')
  const abbaRecords = useRecords('abba')
  const ayraRecords = useRecords('ayra')
  const rimaRecords = useRecords('rima')
  const vaccines = useVaccinesDue('ayra')
  const [late, setLate] = useState(false)
  const [whyOpen, setWhyOpen] = useState(false)
  const [access, setAccess] = useState<Record<string, FamilyLink['access']>>({})

  const byId = Object.fromEntries((people.data ?? []).map((p) => [p.id, p])) as Record<string, Person | undefined>
  const links = family.data?.members ?? []
  const link = (id: string) => links.find((l) => l.personId === id)
  const { rima, abba, ayra } = byId
  const slots = slotsQ.data ?? []
  const today = toISODate(now)
  const yesterday = daysAgo(1, now)

  const events = useMemo(
    () =>
      (eventsQ.data ?? []).map((e) =>
        late && e.date === yesterday && e.slot === 'night' && e.status === 'missed' ? { ...e, status: 'late' as CellStatus } : e,
      ) as WeekDose[],
    [eventsQ.data, late, yesterday],
  )
  const week = events.filter((e) => e.date !== today || e.status === 'taken' || e.status === 'missed' || e.status === 'late')
  const takenWeek = week.filter((e) => e.status === 'taken' || e.status === 'late').length
  const missedLastNight = (eventsQ.data ?? []).some((e) => e.date === yesterday && e.slot === 'night' && e.status === 'missed')
  const nightSlot = slots.find((s) => s.id === 'night')
  const tonight = events.find((e) => e.date === today && e.slot === 'night')

  const medicineById = useMemo(() => {
    const map = new Map<string, Medicine>()
    for (const r of abbaRecords.data ?? []) for (const m of r.medicines ?? []) map.set(m.id, m)
    return map
  }, [abbaRecords.data])
  const nightMeds = (nightSlot?.medicineIds ?? []).map((id) => medicineById.get(id)?.brand ?? id).join(lang === 'bn' ? ', ' : ', ')

  const latestRx = [...(abbaRecords.data ?? [])].filter((r) => r.type === 'rx').sort((x, y) => y.date.localeCompare(x.date))[0]
  const currentMeds = latestRx?.medicines ?? []
  const ayraVax = (ayraRecords.data ?? []).filter((r) => r.type === 'vax')
  const nextVax = vaccines.data?.[0]
  const loading = family.isPending || people.isPending || slotsQ.isPending || eventsQ.isPending

  // This is Rima's view of her family. Another persona reaches it only by typing the address, and their own
  // family lacks the members it is built around, so they go to their own home instead.
  if (family.data && (!link('abba') || !link('ayra') || !link('rima'))) return <Navigate to="/home" replace />

  return (
    <div className="space-y-10">
      <Rise i={0}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <img src={familyScene} alt="" width={128} height={128} className="doel-scene size-24 rounded-2xl object-cover shadow-sm sm:size-32" />
          <div className="min-w-0 flex-[1_1_26rem]">
            <PageHeader
              eyebrow={t('family.eyebrow', { n: formatNumber(links.length || 3, lang) })}
              title={
                <>
                  {t('family.title')} <em className="lp-italic">{t('family.titleEm')}</em>
                </>
              }
              sub={t('family.sub')}
              actions={
                <Button variant="secondary" onClick={() => toast({ title: t('family.addToast'), tone: 'neutral' })}>
                  <UserPlus aria-hidden />
                  {t('family.add')}
                </Button>
              }
            />
          </div>
        </div>
      </Rise>

      {loading || !abba || !ayra || !rima ? (
        <div className="space-y-4" aria-hidden>
          <Skeleton className="h-40 rounded-lg" />
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-96 rounded-lg lg:col-span-2" />
            <Skeleton className="h-96 rounded-lg" />
          </div>
        </div>
      ) : (
        <>
          {missedLastNight && nightSlot && (
            <Rise i={1}>
              <MissedAlert
                person={abba}
                slot={nightSlot}
                medicines={nightMeds}
                resolved={late}
                onLate={() => setLate(true)}
                onUndo={() => setLate(false)}
                takenOf={{ n: takenWeek, total: week.length }}
              />
            </Rise>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Abba: the parent cared for from far away (FC-02, FC-04) */}
            <Rise i={2} className="lg:col-span-2">
              <Card className="h-full p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <MemberHeader
                    person={abba}
                    link={link('abba')!}
                    extra={
                      <Pill className="bg-info-soft text-info">
                        <MapPin aria-hidden />
                        {t('family.far', { city: L(abba.city), from: L(rima.city) })}
                      </Pill>
                    }
                  />
                  <div className="flex shrink-0 flex-col items-center gap-1">
                    <AdherenceRing taken={takenWeek} total={week.length} size={84} />
                    <span className="text-xs font-semibold text-muted">{t('home.thisWeek')}</span>
                  </div>
                </div>
                <div className="mt-6">
                  <DoseWeek person={abba} slots={slots} events={events} />
                </div>
                {tonight && (tonight.status === 'due' || tonight.status === 'upcoming') && nightSlot && (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-surface-2 p-3 ps-4">
                    <p className="text-[0.95rem]">
                      <span className="font-semibold">
                        {t('dose.slot.night')} · {formatClock(nightSlot.time, lang)}
                      </span>{' '}
                      <span className="text-muted">· {t(`family.status.${tonight.status}`)}</span>
                    </p>
                    <Button
                      size="sm"
                      onClick={() => toast({ title: t('family.remindToast', { of: L(abba.forms.possessive) }), tone: 'neutral' })}
                    >
                      <BellRing aria-hidden />
                      {t('family.remindNow', { to: L(abba.forms.objective) })}
                    </Button>
                  </div>
                )}
                {currentMeds.length > 0 && (
                  <div className="mt-6">
                    <p className="lp-eyebrow">{t('family.currentMeds')}</p>
                    <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] gap-2">
                      {currentMeds.map((m) => (
                        <li key={m.id} className="flex items-center gap-2.5 rounded-[16px] bg-surface-2 px-3 py-2.5">
                          <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-rx-soft text-rx">
                            <svg viewBox="0 0 24 12" className="w-4" aria-hidden>
                              <rect x="1" y="1" width="22" height="10" rx="5" fill="currentColor" />
                            </svg>
                          </span>
                          <span className="min-w-0 leading-tight">
                            <span lang="en" className="block truncate font-semibold">
                              {m.brand}
                            </span>
                            <span className="block text-[0.8rem] text-muted tabular">{localizeDigits(m.pattern, lang)}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-2">
                  <CardLink to="/timeline?p=abba" icon={<TimelineIcon className="size-4" />}>
                    {t('family.timeline')}
                  </CardLink>
                  <CardLink to="/records/abba-2026-04-rx/explain" icon={<FileText aria-hidden />}>
                    {t('family.explain')}
                  </CardLink>
                </div>
              </Card>
            </Rise>

            <div className="space-y-4">
              {/* Ayra: the child's vaccines (VX-01) */}
              <Rise i={3}>
                <Card className="p-5 sm:p-6">
                  <MemberHeader person={ayra} link={link('ayra')!} />
                  {nextVax && (
                    <div className="mt-5 flex items-center gap-4 rounded-[20px] bg-vax-soft p-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-surface text-vax">
                        <Syringe className="size-6" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-muted">{t('home.nextVaccine')}</p>
                        <p className="font-semibold leading-snug">{L(nextVax.name)}</p>
                      </div>
                      <p className="shrink-0 text-center leading-none">
                        <span className="lp-display block text-[2.4rem] text-info tabular">
                          {formatNumber(daysBetween(today, nextVax.dueDate), lang)}
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-muted">{t('home.daysLeft')}</span>
                      </p>
                    </div>
                  )}
                  <div className="mt-5">
                    <p className="flex items-baseline justify-between gap-2">
                      <span className="lp-eyebrow">{t('family.epi')}</span>
                      <span className="text-sm font-semibold text-muted">
                        {t('family.epiDone', { n: formatNumber(ayraVax.length, lang) })}
                      </span>
                    </p>
                    <ol className="mt-3 flex items-center gap-1.5" aria-hidden>
                      {ayraVax.map((v) => (
                        <li key={v.id} className="grid size-7 place-items-center rounded-full bg-vax text-surface">
                          <Check className="size-3.5" strokeWidth={3} />
                        </li>
                      ))}
                      <li className="grid size-7 place-items-center rounded-full border-2 border-dashed border-vax text-vax">
                        <Syringe className="size-3.5" />
                      </li>
                    </ol>
                  </div>
                  <div className="mt-5">
                    <CardLink to="/timeline?p=ayra" icon={<TimelineIcon className="size-4" />}>
                      {t('family.schedule')}
                    </CardLink>
                  </div>
                </Card>
              </Rise>

              {/* Rima: herself, with the gentle hereditary reminder (HR-07) */}
              <Rise i={4}>
                <Card className="p-5 sm:p-6">
                  <MemberHeader
                    person={rima}
                    link={link('rima')!}
                    extra={
                      rima.bloodGroupVerifiedBy ? (
                        <Pill className="bg-danger-soft text-danger">
                          <BadgeCheck aria-hidden />
                          <span lang="en">{rima.bloodGroup}</span>
                          <span className="sr-only">{t('family.bloodVerified')}</span>
                        </Pill>
                      ) : null
                    }
                  />
                  <div className="mt-5 rounded-[20px] bg-brand-soft p-4">
                    <p className="flex items-center gap-2 font-semibold text-brand-strong">
                      <HeartHandshake className="size-5" aria-hidden />
                      {t('home.reminderTitle')}
                    </p>
                    <p className="mt-1.5 text-[0.95rem]">{t('home.reminderBody')}</p>
                    <Button variant="secondary" size="sm" className="mt-3" onClick={() => setWhyOpen(true)} aria-haspopup="dialog">
                      {t('home.why')}
                    </Button>
                  </div>
                  <div className="mt-5">
                    <CardLink to="/timeline?p=rima" icon={<TimelineIcon className="size-4" />}>
                      {t('family.records', { n: formatNumber(rimaRecords.data?.length ?? 0, lang) })}
                    </CardLink>
                  </div>
                </Card>
              </Rise>
            </div>
          </div>

          {/* FC-05, FC-06 · Who can see what */}
          <Rise i={5}>
            <section aria-labelledby="roles-title" className="space-y-4">
              <div className="max-w-3xl">
                <h2 id="roles-title" className="lp-display lp-h3">
                  {t('family.rolesTitle')}
                </h2>
                <p className="mt-2 text-muted">{t('family.rolesSub')}</p>
              </div>
              <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Card className="divide-y divide-[var(--lp-line)] px-5 sm:px-6">
                  {links.map((l) => {
                    const p = byId[l.personId]
                    if (!p) return null
                    const value = access[l.personId] ?? l.access
                    return (
                      <div key={l.personId} className="py-4">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                          <PersonAvatar person={p} size={44} />
                          <div className="min-w-0 flex-[1_1_12rem]">
                            <p className="font-semibold">
                              {L(p.shortName)} <span className="font-normal text-muted">· {L(l.relation)}</span>
                            </p>
                            <p className="flex items-center gap-1.5 text-sm text-muted">
                              <Share2 className="size-3.5 shrink-0" aria-hidden />
                              {l.sharesConditions ? t('family.shares') : t('family.noShare')}
                            </p>
                          </div>
                          {l.role === 'self' ? (
                            <Pill className="bg-[var(--lp-pill)] text-[var(--lp-on-pill)]">{t('family.access.self')}</Pill>
                          ) : (
                            <div
                              role="radiogroup"
                              aria-label={t('family.accessLabel', { name: L(p.shortName) })}
                              className="flex rounded-full border-theme border-[var(--lp-line-strong)] bg-surface-2 p-1"
                            >
                              {(['view', 'manage'] as const).map((a) => (
                                <button
                                  key={a}
                                  type="button"
                                  role="radio"
                                  aria-checked={value === a}
                                  onClick={() => {
                                    if (value === a) return
                                    setAccess((prev) => ({ ...prev, [l.personId]: a }))
                                    toast({ title: t('family.accessToast', { name: L(p.shortName) }), tone: 'neutral' })
                                  }}
                                  className={cn(
                                    'min-h-9 rounded-full px-3.5 text-[0.85rem] font-semibold transition-colors',
                                    value === a ? 'bg-[var(--lp-pill)] text-[var(--lp-on-pill)]' : 'text-muted hover:text-ink',
                                  )}
                                >
                                  {t(`family.access.${a}`)}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        {l.personId === 'ayra' && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-surface-2 p-3 ps-4 sm:ms-[3.75rem]">
                            <p className="min-w-0 flex-[1_1_16rem] text-[0.9rem]">
                              <span className="font-semibold">{t('family.release')}</span>
                              <span className="block text-muted">{t('family.releaseBody', { name: L(p.shortName) })}</span>
                            </p>
                            <Button variant="secondary" size="sm" disabled>
                              {t('family.releaseLater')}
                            </Button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </Card>
                <div className="flex flex-col justify-between gap-4 rounded-lg border-2 border-dashed border-[var(--lp-line-strong)] p-5 sm:p-6">
                  <div>
                    <span className="grid size-12 place-items-center rounded-[16px] bg-[var(--lp-pill)] text-[var(--lp-on-pill)]">
                      <UserPlus className="size-6" aria-hidden />
                    </span>
                    <p className="mt-4 text-[1.1rem] font-semibold">{t('family.invite')}</p>
                    <p className="mt-1 text-muted">{t('family.inviteBody', { of: L(abba.forms.possessive) })}</p>
                  </div>
                  <Button onClick={() => toast({ title: t('family.inviteToast'), tone: 'neutral' })}>
                    <Share2 aria-hidden />
                    {t('family.invite')}
                  </Button>
                </div>
              </div>
            </section>
          </Rise>

          <WhySheet open={whyOpen} onOpenChange={setWhyOpen} relative={abba} />
        </>
      )}
    </div>
  )
}
