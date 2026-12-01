import { Check, CircleCheck, Link2, MessageSquareText, Ruler, ScanSearch, TriangleAlert, UserCheck } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode, RefObject } from 'react'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Skeleton } from '@/components/ui/Skeleton'
import type { SampleDocument } from '@/data/mock/samples'
import type { HealthRecord, LabValue, Localized, Person } from '@/data/types'
import { useRecordText } from '@/features/records/recordText'
import { Stamp } from '@/features/records/Stamp'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber } from '@/lib/format'

const EASE = [0.22, 1, 0.36, 1] as const

/** One thing found on the paper. Its id is also the key of its box in `SampleDocument.regions`. */
export interface Field {
  id: string
  lab?: LabValue
  vaccine?: Localized
}

/** In the order they lift off the paper: patient, date, centre, then each result or the vaccine (PL-02). */
export function fieldsOf(record: HealthRecord): Field[] {
  return [
    { id: 'patient' },
    { id: 'date' },
    { id: 'centre' },
    ...(record.labValues ?? []).map((lab) => ({ id: `lab:${lab.id}`, lab })),
    ...(record.vaccines ?? []).map((vaccine) => ({ id: 'vaccine', vaccine })),
  ]
}

/** What the Ground step checks, in order: the name against the family, then each value against its range (PL-04). */
export const checksOf = (fields: Field[]) => fields.filter((f) => f.id === 'patient' || f.lab)

interface StructuredCardProps {
  sample: SampleDocument
  person: Person
  /** The earlier record the linking rules found, if any (PL-06). */
  linked?: HealthRecord
  fields: Field[]
  /** How many fields have settled into the card so far. */
  revealed: number
  /** How many checks have stamped so far. */
  checked: number
  showLink: boolean
  showExplain: boolean
  /** Set in the review step, where the person confirms the date the reader was unsure of (plan §5.8). */
  review?: { confirmed: boolean; onConfirm: () => void; confirmRef: RefObject<HTMLButtonElement | null> }
}

/** The record taking shape: fields settle in one by one, checks stamp on them, then the link and the note. */
export function StructuredCard({ sample, person, linked, fields, revealed, checked, showLink, showExplain, review }: StructuredCardProps) {
  const { typeLabel, longDate, shortDate, L, lang, t } = useRecordText()
  // Fields come from where the paper is: beside the card on wide screens, above it on phones.
  const wide = useMediaQuery('(min-width: 40rem)')
  const { record } = sample
  const checks = checksOf(fields)
  const started = revealed > 0

  const row = (field: Field): { label: string; value: ReactNode; aside?: ReactNode; below?: ReactNode; unsure?: boolean } => {
    const isChecked = checks.indexOf(field) > -1 && checks.indexOf(field) < checked
    if (field.lab) {
      const { lab } = field
      const high = lab.flag !== 'normal'
      return {
        label: L(lab.label),
        value: (
          <>
            <span className="tabular">{formatNumber(lab.value, lang, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}</span>{' '}
            <span lang="en" className="text-sm font-normal text-muted">
              {lab.unit}
            </span>
          </>
        ),
        // The flag stamps in beside the range it was checked against (TL-12). Its line is
        // kept free from the start, so the rows below do not jump as each check lands.
        below: (
          <div className="mt-1.5 flex min-h-7 flex-wrap items-center gap-x-2.5 gap-y-1">
            {isChecked && (
              <>
                <Stamp>
                  <Chip tone={high ? 'danger' : 'neutral'}>
                    {high ? <TriangleAlert aria-hidden /> : <CircleCheck aria-hidden />}
                    {t(`detail.flag.${lab.flag}`)}
                  </Chip>
                </Stamp>
                <span className="text-sm text-muted">{L(lab.reference)}</span>
              </>
            )}
          </div>
        ),
      }
    }
    if (field.vaccine) return { label: t('add.card.vaccine'), value: L(field.vaccine) }
    if (field.id === 'patient') {
      return {
        label: t('add.card.patient'),
        // The name exactly as the paper prints it; the match says who that is in this family.
        value: <span lang="en">{person.name.en}</span>,
        aside: isChecked && (
          <Stamp>
            <Chip tone="brand">
              <UserCheck aria-hidden />
              {t('add.card.matched', { name: L(person.shortName) })}
            </Chip>
          </Stamp>
        ),
      }
    }
    if (field.id === 'centre') return { label: t('add.card.centre'), value: `${L(record.provider)} · ${L(record.place)}` }
    // The date: the one field the reader was unsure of.
    const confirmed = review?.confirmed ?? false
    return {
      label: t('add.card.date'),
      value: <time dateTime={record.date}>{longDate(record.date)}</time>,
      unsure: !confirmed,
      aside: confirmed ? (
        <Chip tone="brand">
          <CircleCheck aria-hidden />
          {t('add.card.confirmed')}
        </Chip>
      ) : (
        <Chip tone="accent">
          <ScanSearch aria-hidden />
          {t('add.card.pleaseCheck')}
        </Chip>
      ),
      below: !confirmed && (
        <div className="mt-2 space-y-2.5">
          <p className="text-[0.92rem] leading-snug">{L(sample.unsureDate)}</p>
          {review && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Button asChild variant="brand">
                <button ref={review.confirmRef} type="button" onClick={review.onConfirm}>
                  <Check aria-hidden />
                  {t('add.card.confirm')}
                </button>
              </Button>
              <span className="min-w-0 flex-[1_1_12rem] text-sm text-muted">{t('add.card.fixLater')}</span>
            </div>
          )}
        </div>
      ),
    }
  }

  return (
    <Card className="space-y-4 p-4 sm:p-5">
      {/* wraps at 200% text on a narrow phone, so the eyebrow never breaks inside a word */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-surface-2">
          {started ? <RecordGlyph type={record.type} size={22} /> : <Skeleton className="size-5 rounded-[6px] bg-line" />}
        </span>
        <div className="min-w-0 flex-[1_1_10rem]">
          <p className="lp-eyebrow">{t('add.card.title')}</p>
          <p className={cn('leading-snug', started ? 'font-semibold' : 'text-muted')}>
            {!started ? t('add.card.waiting') : showLink ? L(record.title) : L(sample.kind)}
          </p>
        </div>
      </div>

      <ul className="space-y-2">
        {fields.map((field, i) => {
          if (i >= revealed) {
            return (
              <li key={field.id} aria-hidden>
                <Skeleton className="h-[3.4rem] rounded-[16px]" />
              </li>
            )
          }
          const { label, value, aside, below, unsure } = row(field)
          return (
            <motion.li
              key={field.id}
              initial={{ opacity: 0, scale: 0.94, ...(wide ? { x: -36 } : { y: -28 }) }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className={cn(
                'rounded-[16px] border-2 px-3.5 py-2.5 transition-colors duration-300',
                unsure ? 'border-dashed border-accent bg-accent-soft' : 'border-transparent bg-surface-2',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                <p className="min-w-0">
                  <span className="block text-[0.82rem] font-semibold text-muted">{label}</span>
                  <span className="block font-semibold leading-snug">{value}</span>
                </p>
                {aside}
              </div>
              {below}
            </motion.li>
          )
        })}
      </ul>

      {showLink && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="rounded-[18px] border border-[var(--lp-line-strong)] p-3.5"
        >
          <p className="flex items-start gap-2 font-semibold leading-snug">
            <Link2 className="mt-0.5 size-[1.15em] shrink-0 text-accent-strong" aria-hidden />
            {linked
              ? t('add.card.linkLab', { date: formatDate(linked.date, lang, { day: 'numeric', month: 'long' }) })
              : t('add.card.linkNone')}
          </p>
          {/* the two records and the dashed link between them, as the timeline will draw it (TL-08) */}
          {linked && (
            <div className="mt-3 rounded-[14px] bg-surface-2 p-3">
              {[linked, record].map((r, i) => (
                <div key={r.id}>
                  {i > 0 && <div aria-hidden className="my-1 ms-[9px] h-4 border-s-2 border-dashed border-linked" />}
                  <p className="flex items-start gap-2.5 leading-snug">
                    <RecordGlyph type={r.type} size={20} className="mt-0.5" />
                    <span className="min-w-0">
                      <span className="block text-sm text-muted">
                        {typeLabel(r.type)} · {shortDate(r.date)}
                      </span>
                      <span className="block font-semibold">{L(r.title)}</span>
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2.5 flex items-start gap-2 text-sm text-muted">
            <Ruler className="mt-0.5 size-[1.1em] shrink-0" aria-hidden />
            {linked ? t('add.card.linkRule') : t('add.card.linkNoneRule')}
          </p>
        </motion.div>
      )}

      {showExplain && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="rounded-[18px] border border-accent/30 bg-accent-soft p-3.5"
        >
          <p className="flex items-start gap-2 font-semibold leading-snug">
            <MessageSquareText className="mt-0.5 size-[1.15em] shrink-0 text-accent-strong" aria-hidden />
            {record.type === 'vax' ? t('add.card.explainVax') : t('add.card.explainLab')}
          </p>
          <p className="mt-2 text-sm text-accent-strong">{t('add.card.explainRule')}</p>
        </motion.div>
      )}
    </Card>
  )
}
