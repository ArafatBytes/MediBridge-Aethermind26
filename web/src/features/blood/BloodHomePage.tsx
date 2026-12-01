import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  Check,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  Clock,
  Droplet,
  FileText,
  FlaskConical,
  HandHeart,
  Hospital as HospitalIcon,
  Info,
  Plus,
  RotateCcw,
  UserRound,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { TimelineIcon } from '@/components/glyphs/TimelineIcon'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { DONATION_GAP_DAYS, rankDonors } from '@/data/blood'
import { useHospitals, usePeople, usePerson, useRecord, useRecords, useViewerId } from '@/data/hooks'
import type { Donor, HealthRecord, Hospital, Person } from '@/data/types'
import { SettingSwitch } from '@/features/accessibility/controls'
import { useNow } from '@/hooks/useNow'
import { daysBetween, toISODate } from '@/lib/dates'
import {
  DonorAvatar,
  GroupSentence,
  groupText,
  GroupTile,
  Rise,
  SafetyNotes,
  SectionTitle,
  useBloodText,
  useReturnFocus,
} from './parts'
import { ProvenanceCard } from './ProvenanceCard'
import { ScreeningSheet } from './ScreeningSheet'
import { openAs, useBlood, useBloodDonors, type Answer, type BloodRequest, type ShareKey } from './store'

/** Shown until a family really asks, so the donor's screen is never empty. Always labelled as a sample. */
const SAMPLE: BloodRequest = {
  fromViewerId: null,
  personId: null,
  group: 'B+',
  units: 1,
  hospitalId: 'rpmch',
  when: 'today',
  time: '16:00',
  seconds: 0,
  donorIds: [],
}

const SHARE_KEYS: ShareKey[] = ['group', 'lastDonation', 'count', 'screening']

function CardTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="lp-eyebrow inline-flex items-center gap-2">
      <span aria-hidden className="size-1.5 rounded-full bg-accent" />
      {children}
    </h2>
  )
}

/** BB-01, BB-02 · The blood group on the profile, and the lab report that verified it. */
function GroupCard({ person }: { person: Person }) {
  const { t, longDate } = useBloodText()
  const report = useRecord(person.bloodGroupVerifiedBy ?? '').data
  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <CardTitle>{t('blood.home.myGroup')}</CardTitle>
      <div className="my-auto flex flex-wrap items-center gap-x-5 gap-y-1 py-4">
        <p lang="en" className="lp-display text-[calc(6.5rem*var(--lp-damp))] leading-none text-danger tabular">
          {groupText(person.bloodGroup)}
        </p>
        <p className="text-[1.3rem] font-semibold">{t(`blood.groupName.${person.bloodGroup}`)}</p>
      </div>
      {person.bloodGroupVerifiedBy ? (
        <div>
          <p className="flex items-start gap-2 font-semibold leading-snug text-brand-strong">
            <BadgeCheck aria-hidden className="mt-0.5 size-[1.2em] shrink-0" />
            {report ? t('blood.home.verifiedBy', { date: longDate(report.date) }) : t('blood.home.verifiedNoDate')}
          </p>
          <Button asChild variant="secondary" size="sm" className="mt-3">
            <Link to={`/records/${person.bloodGroupVerifiedBy}`}>
              <FileText aria-hidden />
              {t('blood.home.seeReport')}
            </Link>
          </Button>
        </div>
      ) : (
        <div>
          <p className="flex items-start gap-2 font-semibold leading-snug text-accent-strong">
            <CircleAlert aria-hidden className="mt-0.5 size-[1.2em] shrink-0" />
            {t('blood.home.notVerified')}
          </p>
          <Button asChild variant="secondary" size="sm" className="mt-3">
            <Link to="/add">
              <Plus aria-hidden />
              {t('blood.home.addReport')}
            </Link>
          </Button>
        </div>
      )}
    </Card>
  )
}

/** BB-09, SUP-08 · "Can I donate now?", from the same 120-day rule the ranking uses. */
function EligibilityCard({ donor, today }: { donor: Donor; today: string }) {
  const { t, num, longDate } = useBloodText()
  const flags = useBlood((s) => s.flags[donor.id])
  const setFlag = useBlood((s) => s.setFlag)
  // A donor's own group always matches itself, so this is just the gap rule, taken from one place.
  const [{ eligible, eligibleOn, waitDays }] = rankDonors([donor], donor.bloodGroup, today)
  const gap = num(DONATION_GAP_DAYS)

  return (
    <Card className="h-full p-5 sm:p-6">
      <CardTitle>{t('blood.home.canTitle')}</CardTitle>
      {eligible ? (
        <div className="mt-3 flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-[18px] bg-brand text-on-brand">
            <Check className="size-7" strokeWidth={3} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[1.35rem] font-semibold leading-snug text-brand-strong">{t('blood.home.canNow')}</p>
            <p className="mt-1 text-muted">
              {t('blood.home.canNowBody', { n: num(daysBetween(donor.lastDonation, today)), gap })}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <p className="lp-display text-[calc(4.2rem*var(--lp-damp))] leading-none text-info tabular">{num(waitDays)}</p>
          <div className="min-w-0 flex-[1_1_12rem]">
            <p className="text-[1.2rem] font-semibold leading-snug">{t('blood.home.waitDays')}</p>
            <p className="mt-1 text-muted">{t('blood.home.waitDate', { date: longDate(eligibleOn), gap })}</p>
          </div>
        </div>
      )}
      <p className="mt-3 flex items-start gap-2 text-sm leading-snug text-muted">
        <Info aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
        <span>
          {t('blood.home.hospitalChecks')} {t('blood.starter')}
        </span>
      </p>

      <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
        <li className="rounded-[16px] bg-surface-2 px-4 py-3">
          <p className="text-sm font-semibold text-muted">{t('blood.home.donations')}</p>
          <p className="text-[1.1rem] font-semibold tabular">{t('blood.home.donationsValue', { n: num(donor.donations) })}</p>
        </li>
        <li className="rounded-[16px] bg-surface-2 px-4 py-3">
          <p className="text-sm font-semibold text-muted">{t('blood.home.lastDate')}</p>
          <p className="text-[1.1rem] font-semibold tabular">
            <time dateTime={donor.lastDonation}>{longDate(donor.lastDonation)}</time>
          </p>
        </li>
      </ul>

      <div className="mt-3 divide-y divide-[var(--lp-line)] border-t border-[var(--lp-line)]">
        <SettingSwitch
          icon={<BellRing />}
          label={t('blood.home.remind')}
          hint={t('blood.home.remindHint')}
          checked={flags?.remind ?? false}
          onCheckedChange={(on) => {
            setFlag(donor.id, 'remind', on)
            if (on) toast({ title: t('blood.home.remindToast'), tone: 'neutral' })
          }}
        />
        <SettingSwitch
          icon={<HandHeart />}
          label={t('blood.home.available')}
          hint={t('blood.home.availableHint')}
          checked={!flags?.unavailable}
          onCheckedChange={(on) => {
            setFlag(donor.id, 'unavailable', !on)
            toast({ title: t('blood.home.availableToast'), tone: 'neutral' })
          }}
        />
      </div>
    </Card>
  )
}

/** A family's request, as the donor sees it: one clear question with two calm answers. */
function RequestCard({
  donor,
  request,
  hospital,
  requester,
}: {
  donor: Donor
  request: BloodRequest
  hospital?: Hospital
  /** Who sent it, when it came from Screen 4 in this visit. */
  requester?: Person
}) {
  const { t, L, bags, whenText } = useBloodText()
  const navigate = useNavigate()
  const answer = useBlood((s) => s.answers[donor.id])
  const actionsRef = useRef<HTMLDivElement>(null)
  const refocus = useRef(false)
  // The pressed button is replaced by the other pair, so focus moves to the first new one instead of <body>.
  // focus() leaves a half-visible button where it is, so the row is also scrolled clear of the phone's dock.
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    actionsRef.current?.querySelector('button')?.focus({ preventScroll: true })
    actionsRef.current?.scrollIntoView({ block: 'nearest' })
  }, [answer])
  const reply = (next: Answer | null) => {
    refocus.current = true
    useBlood.getState().answer(donor.id, next)
    if (next) toast({ title: t('blood.home.answerToast'), tone: 'neutral' })
  }
  const from = request.fromViewerId
  const where = hospital ? `${L(hospital.name)} · ${L(hospital.area)}` : ''

  return (
    <section
      aria-labelledby="bb-req"
      className="overflow-hidden rounded-lg border-theme border-danger/25 bg-surface p-5 shadow-2 sm:p-6"
      style={{ backgroundImage: 'linear-gradient(105deg, var(--mb-danger-soft), transparent 65%)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle id="bb-req">{t('blood.home.reqTitle')}</CardTitle>
        {!from && (
          <Chip tone="accent">
            <FlaskConical aria-hidden />
            {t('blood.home.sample')}
          </Chip>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <GroupTile group={request.group} className="min-h-20 min-w-20 rounded-[22px] bg-danger text-[2rem] text-on-brand" />
        <div className="min-w-0 flex-[1_1_14rem]">
          <p className="text-[1.4rem] font-semibold leading-snug">
            <GroupSentence k="blood.home.reqNeed" values={{ group: groupText(request.group) }} /> ·{' '}
            <span className="tabular">{bags(request.units)}</span>
          </p>
          <p className="text-muted">{t(from ? 'blood.home.reqFrom' : 'blood.home.sampleNote')}</p>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-2">
        {[
          { Icon: HospitalIcon, label: t('blood.home.where'), value: where },
          { Icon: Clock, label: t('blood.home.when'), value: whenText(request.when, request.time) },
        ].map(({ Icon, label, value }) => (
          <li key={label} className="flex items-start gap-3 rounded-[18px] bg-surface/80 p-3 ring-1 ring-[var(--lp-line)]">
            <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-surface-2 text-brand-strong">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 leading-snug">
              <span className="block text-sm font-semibold text-muted">{label}</span>
              <span className="block font-semibold">{value}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-start gap-2 text-[0.95rem] leading-snug">
        <Droplet aria-hidden className="mt-0.5 size-[1.15em] shrink-0 text-danger" />
        <span>
          <GroupSentence k="blood.home.reqMatch" values={{ from: groupText(donor.bloodGroup), to: groupText(request.group) }} />
        </span>
      </p>

      {/* Always in the page, so the confirmation is announced when it appears. */}
      <div role="status">
        {answer && (
          <div className="mt-5 rounded-[20px] bg-surface p-4 ring-1 ring-[var(--lp-line)] sm:p-5">
            <p className="flex items-start gap-2.5 text-[1.1rem] font-semibold leading-snug text-brand-strong">
              <CircleCheck aria-hidden className="mt-0.5 size-[1.2em] shrink-0" />
              {/* The sample reaches no family, so it says how a real answer would travel. */}
              {from
                ? t(answer === 'yes' ? 'blood.home.yesTitle' : 'blood.home.noTitle')
                : t(answer === 'yes' ? 'blood.home.yesTitleSample' : 'blood.home.noTitleSample')}
            </p>
            {answer === 'yes' ? (
              <>
                <p className="mt-1.5">
                  {where} · {whenText(request.when, request.time)}
                </p>
                <SafetyNotes show={['donor', 'money']} className="mt-3" />
              </>
            ) : (
              <p className="mt-1.5 text-muted">{t('blood.home.noBody')}</p>
            )}
          </div>
        )}
      </div>

      <div ref={actionsRef} className="mt-5 flex flex-wrap gap-2">
        {answer ? (
          <>
            <Button variant="secondary" onClick={() => reply(null)}>
              <RotateCcw aria-hidden />
              {t('blood.home.change')}
            </Button>
            {from && requester && (
              <Button variant="secondary" onClick={() => void openAs(from, '/blood/request', navigate)}>
                <UserRound aria-hidden />
                {t('blood.home.backTo', { name: L(requester.shortName) })}
              </Button>
            )}
          </>
        ) : (
          <>
            <Button size="lg" onClick={() => reply('yes')}>
              <Check aria-hidden />
              {t('blood.home.yes')}
            </Button>
            <Button size="lg" variant="secondary" onClick={() => reply('no')}>
              {t('blood.home.no')}
            </Button>
          </>
        )}
      </div>
    </section>
  )
}

/** BB-08 · The donor's own donations, each one a record on their timeline. */
function HistoryCard({ donations, personId }: { donations: HealthRecord[]; personId: string }) {
  const { t, L, num, longDate } = useBloodText()
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[1.15rem] font-semibold leading-snug">{t('blood.home.historyTitle')}</h2>
        <span className="text-sm font-semibold text-muted tabular">{t('blood.home.donationsValue', { n: num(donations.length) })}</span>
      </div>
      {donations.length > 0 ? (
        <ol className="mt-3 space-y-2">
          {donations.map((r) => (
            <li key={r.id}>
              <Link
                to={`/records/${r.id}`}
                className="group flex items-center gap-3 rounded-[18px] bg-surface-2 p-3 transition-colors hover:bg-brand-soft"
              >
                <RecordGlyph type="vax" size={22} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-muted">
                    {L(r.title)} · <time dateTime={r.date}>{longDate(r.date)}</time>
                  </span>
                  <span className="block font-semibold leading-snug">{L(r.place)}</span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-muted">{t('blood.home.historyEmpty')}</p>
      )}
      <Button asChild variant="secondary" size="sm" className="mt-4">
        <Link to={`/timeline?p=${personId}`}>
          <TimelineIcon className="size-4" />
          {t('blood.home.historyTimeline')}
        </Link>
      </Button>
    </Card>
  )
}

/** For someone who is not a donor: what it means, what donors share, and a simulated opt-in (SUP-08). */
function BecomeCard({ personId }: { personId: string }) {
  const { t } = useBloodText()
  const opted = useBlood((s) => s.flags[personId]?.optedIn ?? false)
  const setFlag = useBlood((s) => s.setFlag)
  return (
    <Card className="h-full p-5 sm:p-6">
      <span className="grid size-12 place-items-center rounded-[16px] bg-[var(--lp-pill)] text-[var(--lp-on-pill)]">
        <HandHeart className="size-6" aria-hidden />
      </span>
      <h2 className="mt-4 text-[1.3rem] font-semibold leading-snug">{t('blood.home.becomeTitle')}</h2>
      <p className="mt-1.5 text-muted">{t('blood.home.becomeBody')}</p>
      <div className="mt-4 rounded-[18px] bg-surface-2 p-4">
        <p className="font-semibold">{t('blood.home.becomeShares')}</p>
        <p className="mt-1 text-[0.95rem]">{t('blood.home.becomeSharesBody')}</p>
      </div>
      <p className="mt-3 flex items-start gap-2 font-semibold leading-snug text-brand-strong">
        <CircleCheck aria-hidden className="mt-0.5 size-[1.2em] shrink-0" />
        {t('blood.home.becomeFree')}
      </p>
      {/* One stable name; aria-pressed carries the state, and the line below says what it means. */}
      <Button
        className="mt-5"
        variant={opted ? 'secondary' : 'primary'}
        aria-pressed={opted}
        onClick={() => {
          setFlag(personId, 'optedIn', !opted)
          if (!opted) toast({ title: t('blood.home.becomeToast'), tone: 'neutral' })
        }}
      >
        {opted ? <CircleCheck aria-hidden /> : <HandHeart aria-hidden />}
        {t('blood.home.becomeCta')}
      </Button>
      <p role="status" className="mt-2 text-[0.95rem] leading-snug text-muted">
        {opted ? t('blood.home.becomeDone') : ''}
      </p>
    </Card>
  )
}

function HomeSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  )
}

/**
 * Blood Bridge home (BB-01, BB-02, BB-07–09, SUP-08): the donor's side for
 * Nabila, and a blood group card with a way in for everyone else.
 */
export function BloodHomePage() {
  const { t, L, longDate } = useBloodText()
  const viewerId = useViewerId()
  const today = toISODate(useNow())
  const personQuery = usePerson(viewerId)
  const people = usePeople()
  const records = useRecords(viewerId)
  const hospitals = useHospitals()
  const { donors, isPending: donorsPending } = useBloodDonors()
  const sentRequest = useBlood((s) => s.request)
  const [screenOpen, setScreenOpen] = useState(false)
  const rememberOpener = useReturnFocus(screenOpen)

  const person = personQuery.data
  const donor = donors?.find((d) => d.id === viewerId)
  // A request sent from Screen 4 in this visit, if this donor was asked; otherwise the labelled sample.
  const request = donor && sentRequest?.donorIds.includes(donor.id) ? sentRequest : SAMPLE
  // A donation is a vaccine-lane record without a vaccine list (BB-08).
  const donations = (records.data ?? []).filter((r) => r.type === 'vax' && !r.vaccines).sort((a, b) => b.date.localeCompare(a.date))
  const loading = personQuery.isPending || donorsPending || records.isPending || hospitals.isPending

  return (
    <div className="bb-page space-y-10">
      <Rise i={0}>
        <PageHeader
          eyebrow={t('blood.home.eyebrow')}
          title={
            <>
              {t('blood.home.title')} <em className="lp-italic">{t('blood.home.titleEm')}</em>
            </>
          }
          sub={t('blood.home.sub')}
          actions={
            <>
              <Chip tone="brand" className="min-h-9 px-3">
                <HandHeart aria-hidden />
                {t('blood.home.freeChip')}
              </Chip>
              <Button asChild variant="secondary">
                <Link to="/blood/request">
                  <Droplet aria-hidden />
                  {t('blood.home.requestFor')}
                </Link>
              </Button>
            </>
          }
        />
      </Rise>

      {loading || !person ? (
        <HomeSkeleton />
      ) : donor ? (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <Rise i={1}>
              <GroupCard person={person} />
            </Rise>
            <Rise i={2}>
              <EligibilityCard donor={donor} today={today} />
            </Rise>
          </div>

          <Rise i={3}>
            <RequestCard
              donor={donor}
              request={request}
              hospital={hospitals.data?.find((h) => h.id === request.hospitalId) ?? hospitals.data?.[0]}
              requester={people.data?.find((p) => p.id === request.fromViewerId)}
            />
          </Rise>

          {/* BB-07 · The donor decides what families see, and watches the card change. */}
          <Rise i={4}>
            <section aria-labelledby="bb-sees" className="space-y-4">
              <div className="max-w-3xl">
                <SectionTitle id="bb-sees">{t('blood.home.seesTitle')}</SectionTitle>
                <p className="mt-2 text-muted">{t('blood.home.seesSub')}</p>
              </div>
              <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <Card className="px-5 py-4 sm:px-6">
                  <h3 className="lp-eyebrow pb-1 pt-1">{t('blood.home.shareLabel')}</h3>
                  <div className="divide-y divide-[var(--lp-line)]">
                    {SHARE_KEYS.map((key) => (
                      <SettingSwitch
                        key={key}
                        label={t(`blood.home.share.${key}`)}
                        checked={donor.shares.includes(key)}
                        onCheckedChange={(on) =>
                          useBlood
                            .getState()
                            .edit(donor.id, { shares: SHARE_KEYS.filter((k) => (k === key ? on : donor.shares.includes(k))) })
                        }
                      />
                    ))}
                  </div>
                </Card>
                <Card className="p-5 sm:p-6">
                  <h3 className="lp-eyebrow">{t('blood.home.preview')}</h3>
                  <div className="mt-3 flex items-center gap-3">
                    <DonorAvatar donor={donor} size={48} />
                    <div className="min-w-0">
                      <p className="text-[1.15rem] font-semibold leading-snug">{L(donor.name)}</p>
                      <p className="text-sm text-muted">{L(donor.area)}</p>
                    </div>
                  </div>
                  {/* A switch flips a row to "Chose not to share"; screen readers hear the new row. */}
                  <div aria-live="polite" className="mt-1">
                    <ProvenanceCard donor={donor} today={today} />
                  </div>
                </Card>
              </div>
            </section>
          </Rise>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <Card className="p-5 sm:p-6">
              <span className="grid size-11 place-items-center rounded-full bg-brand-soft text-brand-strong">
                <ClipboardList className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-[1.15rem] font-semibold leading-snug">{t('blood.home.screenTitle')}</h2>
              <p className="mt-1 text-muted">{t('blood.home.screenLast', { date: longDate(donor.screenedOn) })}</p>
              <Button
                variant="secondary"
                className="mt-4"
                onClick={() => {
                  rememberOpener()
                  setScreenOpen(true)
                }}
                aria-haspopup="dialog"
              >
                {t('blood.home.screenOpen')}
              </Button>
            </Card>
            <HistoryCard donations={donations} personId={viewerId} />
          </div>

          <ScreeningSheet donor={donor} today={today} open={screenOpen} onOpenChange={setScreenOpen} />
        </>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Rise i={1}>
            <GroupCard person={person} />
          </Rise>
          <Rise i={2}>
            <BecomeCard personId={viewerId} />
          </Rise>
        </div>
      )}
    </div>
  )
}
