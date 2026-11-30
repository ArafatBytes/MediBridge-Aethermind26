import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BellRing,
  CircleCheck,
  FileText,
  Info,
  Maximize2,
  MessageSquareText,
  TriangleAlert,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { usePeople, useRecord, useRecords } from '@/data/hooks'
import type { HealthRecord, LabValue, Medicine } from '@/data/types'
import { formatNumber } from '@/lib/format'
import { formatClock } from '@/lib/time'
import { FlagWhySheet } from './FlagWhySheet'
import { PictureSchedule } from './PictureSchedule'
import { parsePattern, useRecordText } from './recordText'
import { ScanViewer } from './ScanViewer'
import { SCANS } from './scans'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="lp-eyebrow inline-flex items-center gap-2">
        <span aria-hidden className="size-1.5 rounded-full bg-accent" />
        {title}
      </h2>
      {children}
    </section>
  )
}

/** The registry check stamps in, the clearest sign of grounding (TL-11, PL-03). */
function VerifiedChip({ delay }: { delay: number }) {
  const { t } = useRecordText()
  return (
    <motion.span
      initial={{ opacity: 0, scale: 1.5, rotate: -10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 18, delay }}
      title={t('detail.verifiedHelp')}
    >
      <Chip tone="brand">
        <BadgeCheck aria-hidden />
        {t('detail.verified')}
      </Chip>
    </motion.span>
  )
}

function MedicineRow({ medicine, index }: { medicine: Medicine; index: number }) {
  const { L, t } = useRecordText()
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="text-[1.2rem] font-semibold leading-snug" lang="en">
            {medicine.brand}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[0.95rem] text-muted">
            <span>{L(medicine.form)}</span>
            <ArrowRight className="size-[1em]" aria-hidden />
            <span lang="en" className="font-semibold text-ink">
              {medicine.generic} {medicine.strength}
            </span>
          </p>
        </div>
        {medicine.registryVerified && <VerifiedChip delay={0.25 + index * 0.12} />}
      </div>
      <p className="mt-2">{L(medicine.purpose)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <PictureSchedule pattern={medicine.pattern} size="sm" />
        <div className="flex flex-wrap items-center gap-2">
          <Chip>{t(`detail.food.${medicine.food}`)}</Chip>
          <span className="tabular text-sm font-semibold text-muted" lang="en">
            {medicine.pattern}
          </span>
        </div>
      </div>
    </li>
  )
}

function LabRow({ value, onWhy }: { value: LabValue; onWhy: () => void }) {
  const { L, lang, t } = useRecordText()
  const high = value.flag !== 'normal'
  return (
    <li className="py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-semibold">{L(value.label)}</p>
        <p className="tabular lp-display text-[1.9rem] leading-none">
          {formatNumber(value.value, lang, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
          <span className="text-sm font-normal text-muted" lang="en">
            {' '}
            {value.unit}
          </span>
        </p>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">{L(value.reference)}</p>
        <div className="flex items-center gap-1">
          <Chip tone={high ? 'danger' : 'neutral'}>
            {high ? <TriangleAlert aria-hidden /> : <CircleCheck aria-hidden />}
            {t(`detail.flag.${value.flag}`)}
          </Chip>
          <Button
            variant="ghost"
            size="sm"
            onClick={onWhy}
            aria-haspopup="dialog"
            aria-label={`${t('detail.whyFlag')} ${L(value.label)}`}
          >
            {t('detail.whyFlag')}
          </Button>
        </div>
      </div>
    </li>
  )
}

/** Dose times for the reminders toast, from the patterns on this prescription (MED-02). */
function reminderTimes(record: HealthRecord, lang: 'bn' | 'en', joiner: string) {
  const used = [0, 1, 2].filter((slot) => record.medicines?.some((m) => parsePattern(m.pattern)[slot] > 0))
  const times = ['08:00', '14:00', '21:00']
  return used.map((slot) => formatClock(times[slot], lang)).join(joiner)
}

/** The full record: the original paper beside the structured details (TL-10). */
export function RecordPage() {
  const { id = '' } = useParams()
  const { typeLabel, longDate, shortDate, L, lang, t } = useRecordText()
  const recordQuery = useRecord(id)
  const people = usePeople()
  const siblings = useRecords(recordQuery.data?.personId ?? '')
  const [viewerOpen, setViewerOpen] = useState(false)
  const [flagValue, setFlagValue] = useState<LabValue | null>(null)
  const [remindersOn, setRemindersOn] = useState(false)

  if (recordQuery.isPending) {
    return (
      <div className="space-y-4" aria-hidden>
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  const record = recordQuery.data
  if (!record) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-bold">{t('detail.notFound')}</h1>
      </div>
    )
  }

  const person = people.data?.find((p) => p.id === record.personId)
  const Scan = record.scan ? SCANS[record.scan] : undefined
  const scanTitle = t('detail.scanAlt', { type: typeLabel(record.type), date: longDate(record.date) })
  const all = siblings.data ?? []
  const linked = [
    ...(record.ledTo ?? []).map((target) => all.find((r) => r.id === target)),
    ...all.filter((r) => r.ledTo?.includes(record.id)),
  ].filter(Boolean) as HealthRecord[]
  const explainable = record.type === 'rx' || record.type === 'lab'

  return (
    <div className="space-y-6">
      <Button asChild variant="secondary" size="sm">
        <Link to={`/timeline?p=${record.personId}`}>
          <ArrowLeft aria-hidden />
          {t('detail.back', { of: person ? L(person.forms.possessive) : '' })}
        </Link>
      </Button>

      <header className="flex items-start gap-4 sm:gap-5">
        <span className="lp-glass mt-1 grid size-16 shrink-0 place-items-center rounded-[20px]">
          <RecordGlyph type={record.type} size={34} />
        </span>
        <div className="min-w-0">
          <p className="lp-eyebrow">
            {typeLabel(record.type)} · <time dateTime={record.date}>{longDate(record.date)}</time>
          </p>
          <h1 className="lp-display lp-title mt-1.5">{L(record.title)}</h1>
          <p className="mt-2 text-muted">
            {L(record.provider)} · {L(record.place)}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* the original paper: beside the details on desktop, after them on phones */}
        <Card className="order-2 self-start p-4 sm:p-5 lg:sticky lg:top-24 lg:order-1">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-[1.1rem] font-semibold">{t('detail.scan')}</h2>
            {Scan && (
              <Button variant="ghost" size="sm" onClick={() => setViewerOpen(true)} aria-haspopup="dialog">
                <Maximize2 aria-hidden />
                {t('detail.scanLarger')}
              </Button>
            )}
          </div>
          {Scan ? (
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              className="block w-full rotate-[-0.8deg] overflow-hidden rounded-sm shadow-2 transition-transform duration-300 hover:rotate-0"
            >
              <span className="sr-only">{t('detail.scanLarger')}: </span>
              <Scan title={scanTitle} />
            </button>
          ) : (
            <div className="grid place-items-center gap-3 rounded-md border-2 border-dashed border-line bg-surface-2 px-6 py-12 text-center">
              <FileText className="size-10 text-muted" aria-hidden />
              <p className="max-w-xs text-muted">{t('detail.noScan')}</p>
            </div>
          )}
        </Card>

        <div className="order-1 space-y-6 lg:order-2">
          <Card className="space-y-7 p-5 sm:p-6">
            <h2 className="sr-only">{t('detail.details')}</h2>

            {record.diagnosis && (
              <Section title={t('detail.diagnosis')}>
                <p className="text-lg font-semibold">{L(record.diagnosis)}</p>
              </Section>
            )}

            {record.medicines && (
              <Section title={t('detail.medicines')}>
                <ul className="divide-y divide-line-soft">
                  {record.medicines.map((m, i) => (
                    <MedicineRow key={m.id} medicine={m} index={i} />
                  ))}
                </ul>
                <p className="flex items-start gap-2 text-sm text-muted">
                  <Info className="mt-0.5 size-[1.1em] shrink-0" aria-hidden />
                  {t('detail.registryNote')}
                </p>
              </Section>
            )}

            {record.stay && (
              <Section title={t('detail.stay')}>
                <p className="text-lg font-semibold">
                  {t('detail.days', { n: formatNumber(record.stay.days, lang) })} · {L(record.stay.reason)}
                </p>
              </Section>
            )}

            {record.labValues && (
              <Section title={t('detail.results')}>
                <ul className="divide-y divide-line-soft">
                  {record.labValues.map((v) => (
                    <LabRow key={v.id} value={v} onWhy={() => setFlagValue(v)} />
                  ))}
                </ul>
              </Section>
            )}

            {record.findings && (
              <Section title={t('detail.findings')}>
                <ul className="space-y-2">
                  {record.findings.map((f) => (
                    <li key={f.label.en} className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">{L(f.label)}</span>
                      <span className="text-lg font-bold">{L(f.value)}</span>
                    </li>
                  ))}
                </ul>
                {person?.bloodGroupVerifiedBy === record.id && (
                  <Chip tone="brand">
                    <BadgeCheck aria-hidden />
                    {t('detail.bloodGroupVerified')}
                  </Chip>
                )}
              </Section>
            )}

            {record.vaccines && (
              <Section title={t('detail.vaccines')}>
                <ul className="space-y-2">
                  {record.vaccines.map((v) => (
                    <li key={v.en} className="flex items-center gap-2.5 font-semibold">
                      <RecordGlyph type="vax" size={16} />
                      {L(v)}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {explainable && (
              <div className="flex flex-wrap gap-2 border-t border-line-soft pt-5">
                {explainable && (
                  <Button asChild>
                    <Link to={`/records/${record.id}/explain`}>
                      <MessageSquareText aria-hidden />
                      {t('detail.explain')}
                    </Link>
                  </Button>
                )}
                {record.type === 'rx' && (
                  <Button
                    variant={remindersOn ? 'secondary' : 'accent'}
                    aria-pressed={remindersOn}
                    onClick={() => {
                      const next = !remindersOn
                      setRemindersOn(next)
                      if (next) {
                        toast({
                          title: t('detail.remindersToast'),
                          description: t('detail.remindersToastBody', {
                            times: reminderTimes(record, lang, lang === 'bn' ? ' আর ' : ' and '),
                          }),
                          tone: 'success',
                        })
                      }
                    }}
                  >
                    {remindersOn ? <CircleCheck aria-hidden /> : <BellRing aria-hidden />}
                    {remindersOn ? t('detail.remindersOn') : t('detail.reminders')}
                  </Button>
                )}
              </div>
            )}
          </Card>

          {linked.length > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 text-[1.1rem] font-semibold">{t('detail.linked')}</h2>
              <ul className="space-y-2">
                {linked.map((r) => (
                  <li key={r.id}>
                    <Link
                      to={`/records/${r.id}`}
                      className="group flex items-center gap-3 rounded-[18px] bg-surface-2 p-3 transition-colors hover:bg-brand-soft"
                    >
                      <RecordGlyph type={r.type} size={22} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-muted">
                          {typeLabel(r.type)} · {shortDate(r.date)}
                        </span>
                        <span className="block font-semibold leading-snug">{L(r.title)}</span>
                      </span>
                      <ArrowRight className="size-5 shrink-0 text-muted" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>

      {Scan && <ScanViewer open={viewerOpen} onOpenChange={setViewerOpen} Scan={Scan} title={scanTitle} />}
      <FlagWhySheet value={flagValue} onClose={() => setFlagValue(null)} />
    </div>
  )
}
