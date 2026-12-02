import { useQueries } from '@tanstack/react-query'
import { House, Phone, Pill, Siren, Volume2 } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { useDoseEvents, useDoseSlots, useFamily, usePeople, useRecords, useViewerId } from '@/data/hooks'
import { dataSource } from '@/data/source'
import type { Family, Medicine, Person } from '@/data/types'
import { selfName } from '@/features/persona/personas'
import { InviteBar } from '@/features/invite/InviteBar'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { toISODate } from '@/lib/dates'
import { formatDate } from '@/lib/format'
import { dayPart, formatClock } from '@/lib/time'
import { nextDose } from './doses'
import { EmergencyView } from './EmergencyView'
import { MedicinesView } from './MedicinesView'
import { Reveal } from './Reveal'

const TILE =
  'group flex h-full w-full flex-wrap items-center gap-4 rounded-[28px] border-theme border-[var(--lp-line)] bg-surface p-4 text-start shadow-2 ' +
  'transition-[box-shadow,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:shadow-3 ' +
  'sm:flex-col sm:flex-nowrap sm:items-start sm:gap-5 sm:p-6'

// The medicines tile says whether the next dose is waiting now, went unticked, or comes later.
const HINT = { due: 'medicinesNow', missed: 'medicinesMissed', upcoming: 'medicinesNext' } as const

/** One of the four big tiles: a large picture, two or three words and one short line (AX-05). */
function Tile({
  to,
  onClick,
  icon,
  tone,
  title,
  hint,
}: {
  to?: string
  onClick?: () => void
  icon: ReactNode
  tone: string
  title: string
  hint?: ReactNode
}) {
  const body = (
    <>
      <span aria-hidden className={cn('grid size-16 shrink-0 place-items-center rounded-[20px] [&_svg]:size-8', tone)}>
        {icon}
      </span>
      {/* At 200% text on a narrow phone the words move under the picture, so a Bangla word keeps whole. */}
      <span className="min-w-0 flex-[1_1_9rem] break-words sm:flex-none">
        <span className="block text-[calc(1.4rem*var(--lp-damp))] font-semibold leading-snug">{title}</span>
        {hint ? <span className="mt-1 block leading-snug text-muted">{hint}</span> : null}
      </span>
    </>
  )
  return to ? (
    <Link to={to} className={TILE}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={TILE}>
      {body}
    </button>
  )
}

function SimpleSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-8" aria-hidden>
      <div className="space-y-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-12 w-72 max-w-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 rounded-[28px] sm:h-44" />
        ))}
      </div>
    </div>
  )
}

function SimpleScreens({
  viewer,
  subject,
  family,
  byId,
}: {
  viewer: Person
  subject: Person
  family: Family
  byId: Record<string, Person | undefined>
}) {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const now = useNow()
  const [params] = useSearchParams()
  const view = params.get('view')
  const slotsQ = useDoseSlots(subject.id)
  const eventsQ = useDoseEvents(subject.id)
  const recordsQ = useRecords(subject.id)

  // The sub-views share the /home path, so the shell does not see a new page:
  // move focus to the new content here, as the shell does after navigation.
  const mounted = useRef(false)
  useEffect(() => {
    if (mounted.current) document.getElementById('main')?.focus({ preventScroll: true })
    mounted.current = true
  }, [view])

  if (slotsQ.isPending || eventsQ.isPending || recordsQ.isPending) return <SimpleSkeleton />

  const own = viewer.id === subject.id
  const slots = slotsQ.data ?? []
  const events = eventsQ.data ?? []
  const records = recordsQ.data ?? []
  const latestRx = records.filter((r) => r.type === 'rx').sort((a, b) => b.date.localeCompare(a.date))[0]
  // Records come oldest first, so the newest prescription's entry for a medicine wins.
  const medicines = new Map<string, Medicine>()
  for (const r of records) for (const m of r.medicines ?? []) medicines.set(m.id, m)

  // "Call my family" rings whoever looks after the viewer (Rima, for Abba); a carer rings the person they look after.
  const carerLink = family.carers?.[0]
  const carer = carerLink ? byId[carerLink.personId] : undefined
  const callee = carer ?? (own ? undefined : subject)
  const calleeRelation = carerLink?.relation ?? family.members.find((m) => m.personId === subject.id)?.relation
  const call = callee
    ? () => toast({ title: t('persona.simple.callToast', { to: L(callee.forms.objective) }), tone: 'neutral' })
    : undefined

  const next = nextDose(slots, events, toISODate(now))
  // What he takes now, from his schedule: a newer prescription may hold only a short course (EC-02).
  const scheduled = [...new Set(slots.flatMap((s) => s.medicineIds))]
    .map((id) => medicines.get(id))
    .filter((m): m is Medicine => !!m)

  return (
    <div className={cn('mx-auto space-y-8', view === 'medicines' ? 'max-w-4xl' : 'max-w-3xl')}>
      {view === 'medicines' ? (
        <MedicinesView viewer={viewer} subject={subject} carer={carer} slots={slots} events={events} medicines={medicines} />
      ) : view === 'emergency' ? (
        <EmergencyView
          viewer={viewer}
          subject={subject}
          medicines={scheduled.length ? scheduled : (latestRx?.medicines ?? [])}
          contact={carer ?? (own ? undefined : viewer)}
          contactRelation={carerLink?.relation}
          onCall={carer ? call : undefined}
        />
      ) : (
        <>
          <Reveal index={0}>
            <PageHeader
              companion="welcome"
              eyebrow={formatDate(now, lang, { weekday: 'long', day: 'numeric', month: 'long' })}
              title={
                <>
                  {t(`home.greeting.${dayPart(now)}`)}, <em className="lp-italic">{L(selfName(viewer))}</em>
                </>
              }
              sub={t('persona.simple.sub')}
            />
          </Reveal>
          <nav aria-label={t('persona.simple.tilesLabel')}>
            {/* Four wide rows on a phone, so long words never break; two by two from tablets up. */}
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 sm:gap-4">
              <li>
                <Reveal index={1} className="h-full">
                  <Tile
                    to="/home?view=medicines"
                    icon={<Pill />}
                    tone="bg-brand-soft text-brand-strong"
                    title={t('persona.simple.medicines')}
                    hint={
                      slots.length === 0 ? undefined : next ? (
                        <span className="tabular">
                          {t(`persona.simple.${HINT[next.status]}`, { time: formatClock(next.slot.time, lang) })}
                        </span>
                      ) : (
                        t('persona.simple.medicinesDone')
                      )
                    }
                  />
                </Reveal>
              </li>
              {latestRx && (
                <li>
                  <Reveal index={2} className="h-full">
                    <Tile
                      to={`/records/${latestRx.id}/explain`}
                      icon={<Volume2 />}
                      tone="bg-accent-soft text-accent-strong"
                      title={own ? t('persona.simple.listenMine') : t('persona.simple.listenTheirs', { of: L(subject.forms.possessive) })}
                      hint={t('persona.simple.listenHint')}
                    />
                  </Reveal>
                </li>
              )}
              {callee && (
                <li>
                  <Reveal index={3} className="h-full">
                    <Tile
                      onClick={call}
                      icon={<Phone />}
                      tone="bg-info-soft text-info"
                      title={t('persona.simple.call')}
                      hint={[L(callee.shortName), calleeRelation && L(calleeRelation)].filter(Boolean).join(' · ')}
                    />
                  </Reveal>
                </li>
              )}
              <li>
                <Reveal index={4} className="h-full">
                  <Tile
                    to="/home?view=emergency"
                    icon={<Siren />}
                    tone="bg-danger-soft text-danger"
                    title={t('persona.simple.emergency')}
                    hint={t('persona.simple.emergencyHint')}
                  />
                </Reveal>
              </li>
            </ul>
          </nav>
          <InviteBar />
        </>
      )}

      {(view === 'medicines' || view === 'emergency') && (
        <Button asChild size="lg" variant="secondary" className="flex w-full">
          <Link to="/home">
            <House aria-hidden />
            {t('persona.simple.home')}
          </Link>
        </Button>
      )}
    </div>
  )
}

/**
 * Home in Simple Mode, and on Abba's own phone (AX-05, SUP-04): four big tiles,
 * with the medicines and emergency screens behind `?view=`. It is about the
 * viewer if they take medicines themselves; otherwise about the first person
 * they manage who does (Abba, when Rima switches Simple Mode on).
 */
export function SimpleHome() {
  const viewerId = useViewerId()
  const family = useFamily()
  const people = usePeople()
  const managed = (family.data?.members ?? []).filter((m) => m.role !== 'self' && m.access === 'manage')
  const candidates = [viewerId, ...managed.map((m) => m.personId)]
  // Same query keys as useDoseSlots, so each schedule is fetched once.
  const slotQueries = useQueries({
    queries: candidates.map((id) => ({ queryKey: ['dose-slots', id], queryFn: () => dataSource.getDoseSlots(id) })),
  })

  const byId = Object.fromEntries((people.data ?? []).map((p) => [p.id, p])) as Record<string, Person | undefined>
  const viewer = byId[viewerId]
  const subject = byId[candidates[slotQueries.findIndex((q) => q.data?.length)] ?? viewerId]

  if (!viewer || !subject || !family.data || slotQueries.some((q) => q.isPending)) return <SimpleSkeleton />
  return <SimpleScreens viewer={viewer} subject={subject} family={family.data} byId={byId} />
}
