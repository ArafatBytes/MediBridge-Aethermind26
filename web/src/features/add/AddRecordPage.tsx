import { ArrowRight, Camera, CircleCheck, FileUp, Info, Keyboard, PenLine, RotateCcw, UserRound } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { DoelBadge } from '@/components/brand/Doel'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { PageHeader } from '@/components/layout/PageHeader'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { useFamily, usePerson, useRecordActions, useRecords } from '@/data/hooks'
import { SAMPLES, type SampleDocument } from '@/data/mock/samples'
import type { Person } from '@/data/types'
import { useSession } from '@/data/session'
import { useRecordText } from '@/features/records/recordText'
import { SCANS } from '@/features/records/scans'
import { PAPER_W } from '@/features/records/scans/Paper'
import { Journey } from './Journey'

const EASE = [0.22, 1, 0.36, 1] as const
/** Both sample papers belong to Abba. */
const OWNER_ID = SAMPLES[0].record.personId

/** The ways of adding a record that arrive with the build (TL-01 to TL-04). Shown, never clickable. */
const COMING = [
  { id: 'photo', Icon: Camera },
  { id: 'pdf', Icon: FileUp },
  { id: 'form', Icon: Keyboard },
  { id: 'handwritten', Icon: PenLine },
] as const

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

interface SampleCardProps {
  sample: SampleDocument
  owner: Person
  /** Already added in this visit: the card links to the record and offers to take it off again. */
  added: boolean
  onPick: () => void
  onRemove: () => void
}

function SampleCard({ sample, owner, added, onPick, onRemove }: SampleCardProps) {
  const { longDate, L, t } = useRecordText()
  const { record } = sample
  const Scan = SCANS[record.scan ?? '']
  const titleId = `sample-${record.id}`
  const of = L(owner.forms.possessive)
  const pickRef = useRef<HTMLButtonElement>(null)
  const wasAdded = useRef(added)

  // After "Remove it and try again" that button is gone, so focus moves to the one that replaces it.
  useEffect(() => {
    if (wasAdded.current && !added) pickRef.current?.focus()
    wasAdded.current = added
  }, [added])

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="lp-dots grid h-60 place-items-center overflow-hidden bg-surface-2 px-4">
        <div className="-rotate-2 overflow-hidden rounded-[4px] shadow-2" style={{ width: sample.paperHeight > PAPER_W ? 150 : 236 }}>
          <Scan title={t('add.choose.scanAlt', { kind: L(sample.kind) })} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div>
          <p className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-muted">
            <RecordGlyph type={record.type} size={16} />
            {L(sample.kind)} · <time dateTime={record.date}>{longDate(record.date)}</time>
          </p>
          <h3 id={titleId} className="mt-1.5 text-[1.3rem] font-semibold leading-snug">
            {L(record.title)}
          </h3>
          <p className="mt-0.5 text-muted">
            {L(record.provider)} · {L(record.place)}
          </p>
        </div>
        <p className="flex items-center gap-2.5 font-semibold">
          <PersonAvatar person={owner} size={30} />
          {t('add.choose.whose', { of })}
        </p>
        {added ? (
          <div className="mt-auto space-y-3">
            <Chip tone="brand">
              <CircleCheck aria-hidden />
              {t('add.choose.onTimeline', { of })}
            </Chip>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="secondary">
                <Link to={`/records/${record.id}`} aria-describedby={titleId}>
                  {t('add.choose.see')}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button variant="ghost" onClick={onRemove} aria-describedby={titleId}>
                <RotateCcw aria-hidden />
                {t('add.choose.remove')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-auto">
            <Button asChild>
              <button ref={pickRef} type="button" onClick={onPick} aria-describedby={titleId}>
                {t('add.choose.pick')}
                <ArrowRight aria-hidden />
              </button>
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}

/**
 * Add a record: the simulated "paper → node" upload (Phase 1, step 3; plan §5.5, moment 1).
 * Round 1 has no document-reading code, so the screen offers two built-in sample
 * papers and never pretends to read a file of the visitor's own.
 */
export function AddRecordPage() {
  const { L, t } = useRecordText()
  const family = useFamily()
  const person = usePerson(OWNER_ID)
  const records = useRecords(OWNER_ID)
  const { remove } = useRecordActions()
  const [sample, setSample] = useState<SampleDocument | null>(null)
  const chooseTitle = useRef<HTMLHeadingElement>(null)
  const leftJourney = useRef(false)

  // Back from a journey, keyboard focus returns to the list of papers.
  useEffect(() => {
    if (sample) leftJourney.current = true
    else if (leftJourney.current) chooseTitle.current?.focus()
  }, [sample])

  const owner = person.data
  const failed = family.isError || person.isError || records.isError || owner === null
  // Both papers are Abba's: Nabila and Shahed see whose they are and can open the app as Rima instead.
  const notOurs = family.data && !family.data.members.some((m) => m.personId === OWNER_ID)
  const switched = useRef(false)

  // After "Open as Rima" that button is gone: focus moves to the papers once Rima's family has loaded.
  useEffect(() => {
    if (switched.current && chooseTitle.current) {
      switched.current = false
      chooseTitle.current.focus()
    }
  })
  const onTimeline = new Set(records.data?.map((r) => r.id))

  const removeSample = async (id: string) => {
    await remove(id)
    toast({ title: t('add.choose.removed'), description: t('add.choose.removedBody'), tone: 'neutral' })
  }

  return (
    <div className="space-y-8">
      <Rise i={0}>
        <PageHeader
          companion={owner && !failed && !notOurs ? 'listening' : undefined}
          eyebrow={t('add.title')}
          title={
            <>
              {t('add.heading')} <em className="lp-italic">{t('add.headingEm')}</em>
            </>
          }
          sub={!sample && owner && !notOurs ? t('add.sub', { of: L(owner.forms.possessive) }) : undefined}
        />
      </Rise>

      {failed ? (
        <Card className="grid place-items-center gap-4 px-5 py-14 text-center">
          <DoelBadge interactive size={112} pose="concerned" />
          <p className="max-w-sm text-lg">{t('add.choose.loadError')}</p>
          <Button
            onClick={() => {
              void family.refetch()
              void person.refetch()
              void records.refetch()
            }}
          >
            <RotateCcw aria-hidden />
            {t('add.choose.retry')}
          </Button>
        </Card>
      ) : !owner || !records.data || !family.data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-hidden>
          <Skeleton className="h-[31rem] rounded-lg" />
          <Skeleton className="h-[31rem] rounded-lg" />
        </div>
      ) : notOurs ? (
        <Card className="grid place-items-center gap-4 px-5 py-14 text-center">
          <DoelBadge interactive size={112} />
          <h2 className="lp-display lp-h3">{t('add.choose.notOursTitle')}</h2>
          <p className="max-w-md text-muted">{t('add.choose.notOursBody')}</p>
          <Button
            onClick={() => {
              switched.current = true
              useSession.getState().setViewer('rima')
            }}
          >
            <UserRound aria-hidden />
            {t('add.choose.openAsRima')}
          </Button>
        </Card>
      ) : sample ? (
        <Journey
          key={sample.record.id}
          sample={sample}
          person={owner}
          linked={records.data.find((r) => r.id === sample.ledFrom)}
          onBack={() => setSample(null)}
        />
      ) : (
        <>
          <section aria-labelledby="add-samples" className="space-y-4">
            <Rise i={1} className="space-y-4">
              <h2 id="add-samples" ref={chooseTitle} tabIndex={-1} className="lp-display lp-h3 outline-none">
                {t('add.choose.title')}
              </h2>
              <p className="flex items-start gap-3 rounded-lg border border-accent/30 bg-accent-soft p-4 text-[0.95rem] leading-relaxed text-ink">
                <Info className="mt-0.5 size-5 shrink-0 text-accent-strong" aria-hidden />
                {t('add.choose.honest')}
              </p>
            </Rise>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SAMPLES.map((s, i) => (
                <li key={s.record.id}>
                  <Rise i={2 + i} className="h-full">
                    <SampleCard
                      sample={s}
                      owner={owner}
                      added={onTimeline.has(s.record.id)}
                      onPick={() => setSample(s)}
                      onRemove={() => void removeSample(s.record.id)}
                    />
                  </Rise>
                </li>
              ))}
            </ul>
          </section>

          <Rise i={4}>
            <section aria-labelledby="add-coming" className="space-y-4">
              <div className="max-w-3xl">
                <h2 id="add-coming" className="lp-display lp-h3">
                  {t('add.coming.title')}
                </h2>
                <p className="mt-2 text-muted">{t('add.coming.sub')}</p>
              </div>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13.5rem),1fr))] gap-3">
                {COMING.map(({ id, Icon }) => (
                  <li key={id} className="rounded-lg border-2 border-dashed border-[var(--lp-line-strong)] p-4">
                    <span className="grid size-10 place-items-center rounded-[14px] bg-surface-2 text-muted">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <p className="mt-3 font-semibold leading-snug">{t(`add.coming.${id}.title`)}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{t(`add.coming.${id}.body`)}</p>
                  </li>
                ))}
              </ul>
            </section>
          </Rise>
        </>
      )}
    </div>
  )
}
