import {
  ArrowDown,
  BadgeCheck,
  CircleAlert,
  CircleCheck,
  Clock,
  Hospital as HospitalIcon,
  Info,
  ListOrdered,
  Radar,
  RotateCcw,
  Search,
  Send,
  Timer,
  UserRound,
} from 'lucide-react'
import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { useNavigate } from 'react-router'
import { DoelBadge } from '@/components/brand/Doel'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { DONATION_GAP_DAYS, rankDonors } from '@/data/blood'
import { useFamily, useHospitals, usePeople, useViewerId } from '@/data/hooks'
import { VIEWER_IDS, type ViewerId } from '@/data/session'
import type { BloodGroup, Hospital, Person } from '@/data/types'
import { useNow } from '@/hooks/useNow'
import { cn } from '@/lib/cn'
import { toISODate } from '@/lib/dates'
import { localizeDigits } from '@/lib/format'
import { DonorCard, WaitingDonor, type AskStatus } from './DonorCard'
import { MatchMap } from './MatchMap'
import { GroupSentence, groupText, Rise, SafetyNotes, useBloodText, useReturnFocus } from './parts'
import { ProvenanceSheet } from './ProvenanceCard'
import { RankingSheet } from './RankingSheet'
import { GroupPicker, HospitalPicker, OTHER, StepCard, UnitStepper, WhenPicker, WhoPicker, type WhoOption } from './RequestSteps'
import { openAs, useBlood, useBloodDonors, type BloodRequest, type When } from './store'

type Phase = 'form' | 'matching' | 'results'

/** How long the radar sweeps before the donors appear (plan §5.5, moment 7). */
const SWEEP_MS = 2000

/** Two hours from now, on the hour: a sensible first guess for "today at…". */
function defaultTime() {
  return `${pad(Math.min(23, new Date().getHours() + 2))}:00`
}

/** Whole seconds since the screen opened, frozen once `running` turns false (BB-03). */
const pad = (n: number) => String(n).padStart(2, '0')

function useStopwatch(running: boolean, initial = 0) {
  const [startedAt] = useState(() => Date.now())
  const [seconds, setSeconds] = useState(initial)
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 250)
    return () => clearInterval(timer)
  }, [running, startedAt])
  return seconds
}

/** The visible proof of "under a minute" (BB-03). It ticks silently: only the final time is announced, once. */
function Stopwatch({ seconds, done }: { seconds: number; done: boolean }) {
  const { t, lang } = useBloodText()
  const Icon = done ? CircleCheck : Timer
  return (
    <p
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full border-theme px-4 py-1.5 font-semibold transition-colors',
        done ? 'border-brand/25 bg-brand-soft text-brand-strong' : 'border-[var(--lp-line-strong)] bg-surface text-ink',
      )}
    >
      <Icon aria-hidden className="size-[1.15em] shrink-0" />
      <span className="text-[0.9rem]">{t(done ? 'blood.request.timerDone' : 'blood.request.timer')}</span>
      {/* role="timer" is a silent live region, so screen readers do not hear every second. */}
      <span role="timer" aria-label={t('blood.request.timerName')} className="text-[1.15rem] tabular">
        {localizeDigits(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, lang)}
      </span>
    </p>
  )
}

/** The request so far, on the dark stage card, with the one main action (plan §5.1: one action when it matters). */
function Summary({
  person,
  group,
  units,
  hospital,
  when,
  time,
  headingRef,
  children,
}: {
  person?: Person
  group: BloodGroup | null
  units: number
  hospital: Hospital
  when: When
  time: string
  headingRef: Ref<HTMLHeadingElement>
  children: ReactNode
}) {
  const { t, L, bags, whenText } = useBloodText()
  return (
    <section aria-labelledby="bb-summary" className="relative overflow-hidden rounded-[28px] bg-[#0b1717] p-5 text-white shadow-3 sm:p-6">
      <span aria-hidden className="absolute -left-20 -top-24 size-72 rounded-full bg-[#0f766e] opacity-60 blur-[80px]" />
      <span aria-hidden className="absolute -bottom-28 -right-16 size-64 rounded-full bg-[#b45309] opacity-45 blur-[80px]" />
      <div className="relative flex flex-wrap items-end gap-x-10 gap-y-5">
        <div className="min-w-0 flex-[1_1_15rem]">
          <h2
            id="bb-summary"
            ref={headingRef}
            tabIndex={-1}
            className="flex w-fit items-center gap-2 rounded-[8px] text-[0.9rem] font-semibold text-white/70"
          >
            <span aria-hidden className="size-1.5 rounded-full bg-[#fbbf24]" />
            {t('blood.request.summary')}
          </h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {group ? (
              <p lang="en" className="lp-display text-[calc(3.8rem*var(--lp-damp))] leading-none tabular">
                {groupText(group)}
              </p>
            ) : (
              <p className="lp-display text-[calc(3.8rem*var(--lp-damp))] leading-none">
                <span aria-hidden>—</span>
                <span className="sr-only">{t('blood.request.noGroup')}</span>
              </p>
            )}
            <p className="min-w-0 leading-snug">
              <span className="block text-[1.15rem] font-semibold tabular">{bags(units)}</span>
              <span className="block text-white/75">
                {person
                  ? t('blood.request.for', { of: L(person.forms.possessive), name: L(person.shortName) })
                  : t('blood.request.forOther')}
              </span>
            </p>
          </div>
          <ul className="mt-4 space-y-2 text-[0.95rem] leading-snug">
            <li className="flex items-start gap-2.5">
              <HospitalIcon aria-hidden className="mt-0.5 size-[1.15em] shrink-0 text-white/70" />
              {L(hospital.name)}
            </li>
            <li className="flex items-start gap-2.5">
              <Clock aria-hidden className="mt-0.5 size-[1.15em] shrink-0 text-white/70" />
              {whenText(when, time)}
            </li>
          </ul>
        </div>
        <div className="min-w-0 flex-[1_1_15rem] space-y-3">{children}</div>
      </div>
    </section>
  )
}

function RequestSkeleton() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]" aria-hidden>
      <Skeleton className="h-80 rounded-[28px] lg:col-start-2 lg:row-start-1" />
      <div className="space-y-4 lg:col-start-1 lg:row-start-1">
        <Skeleton className="h-36 rounded-lg" />
        <Skeleton className="h-60 rounded-lg" />
        <Skeleton className="h-40 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
        <Skeleton className="h-36 rounded-lg" />
      </div>
    </div>
  )
}

/** What the shapes in the picture mean. Hidden from screen readers along with the picture it explains. */
function MapLegend() {
  const { t, num } = useBloodText()
  return (
    <ul aria-hidden className="space-y-1.5 text-[0.85rem] leading-snug text-muted">
      <li className="flex items-center gap-2.5">
        <span className="grid size-5 shrink-0 place-items-center rounded-[6px] bg-[var(--lp-pill)] text-[0.8rem] font-bold leading-none text-[var(--lp-on-pill)]">
          +
        </span>
        {t('blood.map.hospital')}
      </li>
      <li className="flex items-start gap-2.5">
        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-[0.7rem] font-bold leading-none text-on-brand tabular">
          {num(1)}
        </span>
        {t('blood.map.now')}
      </li>
      <li className="flex items-center gap-2.5">
        <span className="size-5 shrink-0 rounded-full border-2 border-dashed border-muted" />
        {t('blood.map.later')}
      </li>
      <li>{t('blood.map.rings')}</li>
    </ul>
  )
}

const WHITE_PILL = 'w-full bg-white text-[#0d1c1c] shadow-none hover:shadow-none'

function RequestFlow({ viewerId, fresh, onReset }: { viewerId: ViewerId; fresh: boolean; onReset: () => void }) {
  const { t, L, num } = useBloodText()
  const reduced = useReducedMotionConfig()
  const navigate = useNavigate()
  const now = useNow()
  const today = toISODate(now)
  const family = useFamily()
  const people = usePeople()
  const hospitalsQuery = useHospitals()
  const { donors, isPending: donorsPending } = useBloodDonors()
  const answers = useBlood((s) => s.answers)
  const flags = useBlood((s) => s.flags)
  const sent = useBlood((s) => (s.request?.fromViewerId === viewerId ? s.request : null))
  // A request this persona already sent comes back as it was left, so a donor's reply shows on their card.
  const [restored] = useState<BloodRequest | null>(sent)

  // `undefined` means "not changed yet": the value then follows what the app already knows (WCAG 3.3.7).
  const [who, setWho] = useState<string | undefined>(restored ? (restored.personId ?? OTHER) : undefined)
  const [groupPick, setGroupPick] = useState<BloodGroup | undefined>(restored?.group)
  const [hospitalPick, setHospitalPick] = useState<string | undefined>(restored?.hospitalId)
  const [units, setUnits] = useState(restored?.units ?? 1)
  const [when, setWhen] = useState<When>(restored?.when ?? 'asap')
  const [time, setTime] = useState(() => restored?.time ?? defaultTime())
  const [phase, setPhase] = useState<Phase>(restored ? 'results' : 'form')
  const [picked, setPicked] = useState<string[] | null>(null)
  const [groupMissing, setGroupMissing] = useState(false)
  const [cardFor, setCardFor] = useState<string | null>(null)
  const [rankOpen, setRankOpen] = useState(false)
  const seconds = useStopwatch(phase !== 'results', restored?.seconds)

  const resultsRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const groupStepRef = useRef<HTMLDivElement>(null)
  const summaryRef = useRef<HTMLHeadingElement>(null)
  // Both sheets give focus back to the button that opened them; only one is ever open.
  const rememberOpener = useReturnFocus(cardFor !== null || rankOpen)

  const links = family.data?.members ?? []
  const whoId = who ?? family.data?.focusPersonId ?? OTHER
  const person = people.data?.find((p) => p.id === whoId)
  const hospitals = hospitalsQuery.data ?? []
  // A city is matched by name: the last part of an area such as "Dhap, Rangpur".
  const cityOf = (area: string) => area.split(', ').pop()
  const cityHospital = person && hospitals.find((h) => cityOf(h.area.en) === person.city.en)
  const hospital = hospitals.find((h) => h.id === hospitalPick) ?? cityHospital ?? hospitals[0]
  const group = groupPick ?? person?.bloodGroup ?? null
  const recipientId = person?.id

  // Only donors in the hospital's city are near it; the invented donors all live around Rangpur.
  const cityDonors = (donors ?? []).filter((d) => hospital && cityOf(d.area.en) === cityOf(hospital.area.en))
  // The person who needs the blood is never their own donor. A donor who has switched "I am available to
  // donate" off is left out of new searches (SUP-08); a request already sent still shows whom it asked.
  const candidates = cityDonors.filter(
    (d) => d.id !== recipientId && (!flags[d.id]?.unavailable || sent?.donorIds.includes(d.id)),
  )
  const ranked = group && donors ? rankDonors(candidates, group, today) : []
  const eligible = ranked.filter((r) => r.eligible)
  const waiting = ranked.filter((r) => !r.eligible)
  // The first three stay ticked until the family chooses for themselves.
  const askedIds = sent?.donorIds ?? picked ?? eligible.slice(0, 3).map((r) => r.donor.id)
  const chosen = eligible.filter((r) => askedIds.includes(r.donor.id))
  // A donor who is also a demo persona (Nabila): the judge can step into her side of this request.
  const personaDonor = sent?.donorIds.find((id): id is ViewerId => VIEWER_IDS.includes(id as ViewerId))
  const personaDonorName = donors?.find((d) => d.id === personaDonor)?.name

  const showResults = () => {
    resultsRef.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
    headingRef.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (phase !== 'matching') return
    // Bring the picture into view and move keyboard and screen-reader focus to the results.
    resultsRef.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
    headingRef.current?.focus({ preventScroll: true })
    // With reduced motion there is no sweep, only a moment for "Looking…" to be heard (AX-12).
    const timer = setTimeout(() => setPhase('results'), reduced ? 400 : SWEEP_MS)
    return () => clearTimeout(timer)
  }, [phase, reduced])

  const loading = family.isPending || people.isPending || hospitalsQuery.isPending || donorsPending || !hospital
  useEffect(() => {
    // "New request" remounts the flow: start keyboard and screen-reader users at the request again.
    if (fresh && !loading) summaryRef.current?.focus()
  }, [fresh, loading])

  const justSent = sent !== null && restored === null
  useEffect(() => {
    // Sending folds the form away; keep the reader on the results rather than wherever the page lands.
    if (!justSent) return
    resultsRef.current?.scrollIntoView({ block: 'start' })
    headingRef.current?.focus({ preventScroll: true })
  }, [justSent])

  const chooseWho = (id: string) => {
    setWho(id)
    setGroupPick(undefined)
    setHospitalPick(undefined)
    setPicked(null)
    setGroupMissing(false)
    // Nothing is known about someone else's blood group, so the search waits for one.
    if (id === OTHER) setPhase('form')
  }

  const find = () => {
    if (!group) {
      setGroupMissing(true)
      groupStepRef.current?.focus()
      return
    }
    setPhase('matching')
  }

  const send = () => {
    if (!group || !hospital) return
    if (chosen.length === 0) {
      toast({ title: t('blood.send.none'), tone: 'neutral' })
      return
    }
    useBlood.getState().send({
      fromViewerId: viewerId,
      personId: recipientId ?? null,
      group,
      units,
      hospitalId: hospital.id,
      when,
      time,
      seconds,
      donorIds: chosen.map((r) => r.donor.id),
    })
    toast({
      title: t(chosen.length === 1 ? 'blood.send.toastOne' : 'blood.send.toast', { n: num(chosen.length) }),
      description: t('blood.send.toastBody'),
      tone: 'success',
    })
  }

  const statusOf = (donorId: string): AskStatus | undefined =>
    sent ? (sent.donorIds.includes(donorId) ? (answers[donorId] ?? 'sent') : 'skipped') : undefined

  const took =
    seconds < 60
      ? t('blood.request.tookSeconds', { s: num(seconds) })
      : t('blood.request.tookMinutes', { m: num(Math.floor(seconds / 60)), s: num(seconds % 60) })
  const outcome = [
    eligible.length ? t('blood.status.found', { n: num(eligible.length) }) : t('blood.status.none'),
    waiting.length ? t('blood.status.later', { n: num(waiting.length) }) : '',
  ].join(' ')

  const whoOptions: WhoOption[] = [
    ...links.flatMap((link) => {
      const p = people.data?.find((x) => x.id === link.personId)
      return p ? [{ id: p.id, person: p, note: L(link.relation) }] : []
    }),
    { id: OTHER, note: t('blood.request.otherHint') },
  ]
  const past = when === 'today' && time <= `${pad(now.getHours())}:${pad(now.getMinutes())}`

  return (
    <div className="bb-page space-y-10">
      <Rise i={0}>
        <PageHeader
          eyebrow={t('blood.request.eyebrow')}
          title={
            <>
              {t('blood.request.title')} <em className="lp-italic">{t('blood.request.titleEm')}</em>
            </>
          }
          sub={t('blood.request.sub')}
          actions={<Stopwatch seconds={seconds} done={phase === 'results'} />}
        />
      </Rise>

      {/* Heard, not seen: what the search is doing, and the final time once (BB-03). */}
      <p role="status" className="sr-only">
        {phase === 'matching' && hospital
          ? t('blood.status.looking', { hospital: L(hospital.name) })
          : phase === 'results'
            ? outcome
            : ''}
      </p>
      <p role="status" className="sr-only">
        {phase === 'results' ? took : ''}
      </p>

      {loading ? (
        <RequestSkeleton />
      ) : (
        <>
          <div className={cn('grid items-start gap-6', !sent && 'lg:grid-cols-[minmax(0,1fr)_21rem]')}>
            {/* First in reading and focus order, so the pre-filled request can be sent straight away, even on
                a phone; on wide screens it sits beside the steps (BB-03, WCAG 3.3.7). */}
            <Rise i={1} className={cn('min-w-0', !sent && 'lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1')}>
              <Summary
                person={person}
                group={group}
                units={units}
                hospital={hospital}
                when={when}
                time={time}
                headingRef={summaryRef}
              >
                {sent ? (
                  <Button
                    variant="secondary"
                    className="w-full border-white/35 bg-transparent text-white hover:border-white/60 hover:bg-white/10"
                    onClick={() => {
                      useBlood.getState().clear()
                      onReset()
                    }}
                  >
                    <RotateCcw aria-hidden />
                    {t('blood.send.new')}
                  </Button>
                ) : phase === 'results' ? (
                  <>
                    <Button size="lg" className={WHITE_PILL} onClick={showResults}>
                      <ArrowDown aria-hidden />
                      {t('blood.request.seeDonors')}
                    </Button>
                    <p className="text-[0.85rem] leading-snug text-white/70">{t('blood.request.liveHint')}</p>
                  </>
                ) : (
                  <Button size="lg" className={WHITE_PILL} onClick={find} disabled={phase === 'matching'}>
                    <Search aria-hidden />
                    {t(phase === 'matching' ? 'blood.request.finding' : 'blood.request.find')}
                  </Button>
                )}
                <p className="text-[0.85rem] leading-snug text-white/70">{t('blood.request.freeLine')}</p>
              </Summary>
            </Rise>

            {!sent && (
              <div className="min-w-0 space-y-4 lg:col-start-1 lg:row-start-1">
                <Rise i={1}>
                  <Card className="p-5 sm:p-6">
                    <h2 id="bb-who" className="text-[1.25rem] font-semibold leading-snug">
                      {t('blood.request.who')}
                    </h2>
                    <div className="mt-4">
                      <WhoPicker labelledBy="bb-who" options={whoOptions} value={whoId} onChange={chooseWho} />
                    </div>
                  </Card>
                </Rise>

                <Rise i={2}>
                  <div ref={groupStepRef} tabIndex={-1} className="rounded-lg">
                    <StepCard
                      n={1}
                      id="bb-group"
                      title={t('blood.request.group')}
                      hint={
                        <p
                          id="bb-group-hint"
                          className={cn(
                            'mt-1 flex items-start gap-1.5 text-[0.92rem] font-semibold leading-snug',
                            person?.bloodGroupVerifiedBy && group === person.bloodGroup ? 'text-brand-strong' : 'text-accent-strong',
                          )}
                        >
                          {!person ? (
                            <>
                              <UserRound aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
                              {t('blood.request.groupChoose')}
                            </>
                          ) : group !== person.bloodGroup ? (
                            <>
                              <CircleAlert aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
                              <span>
                                <GroupSentence
                                  k="blood.request.groupMismatch"
                                  values={{
                                    of: L(person.forms.possessive),
                                    known: groupText(person.bloodGroup),
                                    chosen: group ? groupText(group) : '',
                                  }}
                                />
                              </span>
                            </>
                          ) : person.bloodGroupVerifiedBy ? (
                            <>
                              <BadgeCheck aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
                              {t('blood.request.groupFromReport', { of: L(person.forms.possessive) })}
                            </>
                          ) : (
                            <>
                              <CircleAlert aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
                              {t('blood.request.groupFromProfile', { of: L(person.forms.possessive) })}
                            </>
                          )}
                        </p>
                      }
                    >
                      <GroupPicker
                        labelledBy="bb-group"
                        describedBy="bb-group-hint"
                        value={group}
                        onChange={(g) => {
                          setGroupPick(g)
                          setPicked(null)
                          setGroupMissing(false)
                        }}
                      />
                      {groupMissing && (
                        <p role="alert" className="mt-3 flex items-start gap-2 font-semibold text-danger">
                          <CircleAlert aria-hidden className="mt-1 size-[1.15em] shrink-0" />
                          {t('blood.request.groupNeeded')}
                        </p>
                      )}
                    </StepCard>
                  </div>
                </Rise>

                <Rise i={3}>
                  <StepCard n={2} id="bb-units" title={t('blood.request.units')}>
                    <UnitStepper labelledBy="bb-units" value={units} onChange={setUnits} />
                  </StepCard>
                </Rise>

                <Rise i={4}>
                  <StepCard
                    n={3}
                    id="bb-hospital"
                    title={t('blood.request.hospital')}
                    hint={
                      person && cityHospital?.id === hospital.id ? (
                        <p className="mt-1 text-[0.92rem] leading-snug text-muted">
                          {t('blood.request.hospitalFromCity', { city: L(person.city) })}
                        </p>
                      ) : null
                    }
                  >
                    <HospitalPicker labelledBy="bb-hospital" hospitals={hospitals} value={hospital.id} onChange={setHospitalPick} />
                  </StepCard>
                </Rise>

                <Rise i={5}>
                  <StepCard n={4} id="bb-when" title={t('blood.request.when')}>
                    <WhenPicker labelledBy="bb-when" when={when} time={time} past={past} onWhen={setWhen} onTime={setTime} />
                  </StepCard>
                </Rise>
              </div>
            )}

          </div>

          {phase !== 'form' && group && (
            <section ref={resultsRef} aria-labelledby="bb-results" className="scroll-mt-6 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                <div className="min-w-0">
                  <h2 id="bb-results" ref={headingRef} tabIndex={-1} className="lp-display lp-h3 rounded-[8px]">
                    {t(phase === 'matching' ? 'blood.results.looking' : 'blood.results.title')}
                  </h2>
                  <p className="mt-1 text-muted">
                    <GroupSentence k="blood.results.sub" values={{ group: groupText(group), hospital: L(hospital.name) }} />
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    rememberOpener()
                    setRankOpen(true)
                  }}
                  aria-haspopup="dialog"
                >
                  <ListOrdered aria-hidden />
                  {t('blood.results.how')}
                </Button>
              </div>

              {sent && (
                <div className="flex flex-wrap items-center gap-4 rounded-lg border-theme border-brand/25 bg-brand-soft p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-brand text-on-brand">
                    <Send className="size-6" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-[1_1_16rem]">
                    <p className="text-[1.1rem] font-semibold leading-snug text-brand-strong">
                      {t(sent.donorIds.length === 1 ? 'blood.send.doneTitleOne' : 'blood.send.doneTitle', {
                        n: num(sent.donorIds.length),
                      })}
                    </p>
                    <p className="text-ink">{t('blood.send.doneBody')}</p>
                  </div>
                  {personaDonor && personaDonorName && (
                    <Button variant="secondary" onClick={() => void openAs(personaDonor, '/blood', navigate)}>
                      <UserRound aria-hidden />
                      {t('blood.send.asDonor', { name: L(personaDonorName).split(' ')[0] })}
                    </Button>
                  )}
                </div>
              )}

              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
                {/* Phones: the picture, then the donors, then the notes. Desktop: picture and notes in a side column. */}
                <div className="contents lg:sticky lg:top-24 lg:order-last lg:block lg:min-w-0 lg:space-y-4">
                  <Card className="space-y-4 p-5">
                    <MatchMap ranked={ranked} order={(donors ?? []).map((d) => d.id)} sweeping={phase === 'matching'} />
                    <MapLegend />
                    <p className="flex items-start gap-2 text-[0.82rem] leading-snug text-muted">
                      <Info aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
                      {t('blood.map.note')}
                    </p>
                  </Card>
                  {/* Always beside the results: free, no money, and the hospital still screens (BB-10–12). */}
                  <div className="order-last rounded-lg border-theme border-[var(--lp-line)] bg-surface-2 p-5">
                    <h3 className="lp-eyebrow">{t('blood.results.notes')}</h3>
                    <SafetyNotes show={['free', 'money', 'screening']} className="mt-3" />
                  </div>
                </div>

                {phase === 'matching' ? (
                  <div className="space-y-3" aria-hidden>
                    <Skeleton className="h-52 rounded-lg" />
                    <Skeleton className="h-52 rounded-lg" />
                    <Skeleton className="h-52 rounded-lg" />
                  </div>
                ) : (
                  <div className="min-w-0 space-y-8">
                    <div className="space-y-3">
                      <h3 className="text-[1.2rem] font-semibold leading-snug">
                        {t('blood.results.now')} <span className="font-normal text-muted tabular">({num(eligible.length)})</span>
                      </h3>
                      {eligible.length > 0 ? (
                        <ol className="space-y-3">
                          {eligible.map((r, i) => (
                            <DonorCard
                              key={r.donor.id}
                              ranked={r}
                              rank={i + 1}
                              index={i}
                              needed={group}
                              today={today}
                              status={statusOf(r.donor.id)}
                              asked={askedIds.includes(r.donor.id)}
                              onAsk={(on) =>
                                setPicked(on ? [...askedIds, r.donor.id] : askedIds.filter((id) => id !== r.donor.id))
                              }
                              onCard={() => {
                                rememberOpener()
                                setCardFor(r.donor.id)
                              }}
                            />
                          ))}
                        </ol>
                      ) : (
                        <div className="grid justify-items-center gap-4 rounded-lg border-2 border-dashed border-[var(--lp-line-strong)] px-5 py-10 text-center">
                          <DoelBadge pose="concerned" size={96} />
                          <p className="max-w-sm text-[1.1rem] leading-snug">{t('blood.results.empty')}</p>
                          {cityDonors.length === 0 && (
                            <p className="max-w-sm text-[0.92rem] leading-snug text-muted">{t('blood.results.emptyCity')}</p>
                          )}
                          <Button onClick={() => toast({ title: t('blood.results.widenToast'), tone: 'neutral' })}>
                            <Radar aria-hidden />
                            {t('blood.results.widen')}
                          </Button>
                        </div>
                      )}
                      {eligible.length > 0 && !sent && (
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-[20px] bg-surface-2 p-4">
                          <p className="min-w-0 flex-[1_1_13rem] text-[0.95rem] leading-snug text-muted">{t('blood.send.hint')}</p>
                          <Button size="lg" onClick={send}>
                            <Send aria-hidden />
                            {t(chosen.length === 1 ? 'blood.send.one' : 'blood.send.many', { n: num(chosen.length) })}
                          </Button>
                        </div>
                      )}
                    </div>

                    {waiting.length > 0 && (
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-[1.2rem] font-semibold leading-snug">
                            {t('blood.results.later')} <span className="font-normal text-muted tabular">({num(waiting.length)})</span>
                          </h3>
                          <p className="text-[0.92rem] text-muted">{t('blood.results.laterHint', { days: num(DONATION_GAP_DAYS) })}</p>
                        </div>
                        <ul className="space-y-2">
                          {waiting.map((r) => (
                            <WaitingDonor
                              key={r.donor.id}
                              ranked={r}
                              onCard={() => {
                                rememberOpener()
                                setCardFor(r.donor.id)
                              }}
                            />
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}

      <ProvenanceSheet donor={donors?.find((d) => d.id === cardFor) ?? null} today={today} onClose={() => setCardFor(null)} />
      {group && <RankingSheet group={group} open={rankOpen} onOpenChange={setRankOpen} />}
    </div>
  )
}

/** Screen 4 · Blood request (BB-03–07, BB-10–12): four steps, a visible timer, ranked donors and their provenance. */
export function BloodRequestPage() {
  const viewerId = useViewerId()
  const [round, setRound] = useState(0)
  // A fresh flow for each persona and each "New request", so the stopwatch starts again.
  return (
    <RequestFlow
      key={`${viewerId}-${round}`}
      viewerId={viewerId}
      fresh={round > 0}
      onReset={() => setRound((n) => n + 1)}
    />
  )
}
