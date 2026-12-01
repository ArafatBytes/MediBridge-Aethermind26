import { ArrowDown, ArrowUp, BadgeCheck, CircleCheck, FlaskConical, Info, TriangleAlert } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DoelMark } from '@/components/brand/BrandMark'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { Skeleton } from '@/components/ui/Skeleton'
import type { HealthRecord, LabValue, Lang, Person } from '@/data/types'
import { labNumber, scheduleWords } from '@/features/explain/buildExplanation'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber, parseISODate } from '@/lib/format'
import { buildPack, type Purpose } from './buildPack'
import './bridgepack.css'

const FLAG_ICON: Record<LabValue['flag'], typeof ArrowUp> = { high: ArrowUp, low: ArrowDown, normal: CircleCheck }

const SHEET = 'mx-auto w-full rounded-[6px] border-theme border-[var(--lp-line-strong)] bg-surface p-5 shadow-3 sm:p-8'
const MEDICINE_GRID = '@2xl:grid-cols-[1.6fr_1.4fr_1.4fr_1fr_0.7fr]'
const RESULT_GRID = '@2xl:grid-cols-[1.25fr_0.9fr_0.8fr_1.25fr_0.9fr_1.5fr]'

function ageOf(birthISO: string, now: Date) {
  const b = parseISODate(birthISO)
  let months = (now.getFullYear() - b.getFullYear()) * 12 + now.getMonth() - b.getMonth()
  if (now.getDate() < b.getDate()) months -= 1
  return { y: Math.floor(months / 12), m: months % 12 }
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-[var(--lp-line-strong)] pb-1.5">
        <h3 id={id} className="lp-eyebrow">
          {title}
        </h3>
        {note ? <p className="text-[0.82rem] text-muted">{note}</p> : null}
      </div>
      <div className="mt-2.5">{children}</div>
    </section>
  )
}

/**
 * A table on a wide sheet and on paper; on a narrow phone each row becomes a
 * block of labelled values, so nothing scrolls sideways at 200% text
 * (WCAG 1.4.10). The table roles hold in both layouts, so a screen reader
 * always hears the column name with each value.
 */
function Table({
  label,
  columns,
  grid,
  full,
  rows,
}: {
  label: string
  columns: string[]
  /** The column widths of the wide layout. */
  grid: string
  /** Columns that take a whole line in the narrow layout, because their values run long. */
  full: number[]
  rows: { key: string; cells: ReactNode[] }[]
}) {
  return (
    <div role="table" aria-label={label}>
      <div role="rowgroup">
        <div role="row" className={cn('sr-only gap-x-4 pb-1.5 @2xl:not-sr-only @2xl:grid', grid)}>
          {columns.map((column) => (
            <span key={column} role="columnheader" className="text-[0.78rem] font-semibold text-muted">
              {column}
            </span>
          ))}
        </div>
      </div>
      <div role="rowgroup" className="divide-y divide-[var(--lp-line)] border-y border-[var(--lp-line)]">
        {rows.map((row) => (
          <div
            key={row.key}
            role="row"
            className={cn('grid grid-cols-[repeat(auto-fill,minmax(min(100%,7.5rem),1fr))] gap-x-4 gap-y-2 py-2', grid)}
          >
            {row.cells.map((cell, i) => (
              <div key={columns[i]} role="cell" className={cn('min-w-0', full.includes(i) && 'col-span-full @2xl:col-span-1')}>
                {i > 0 && (
                  <span aria-hidden className="block text-[0.78rem] font-semibold text-muted @2xl:hidden">
                    {columns[i]}
                  </span>
                )}
                {cell}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

interface PackSheetProps {
  person: Person
  records: HealthRecord[]
  purpose: Purpose
  /** The pack's own language: English for a doctor abroad, whatever the app is set to (SUP-11). */
  lang: Lang
  now: Date
}

/**
 * The Bridge Pack itself: one sheet of paper, built only from the person's
 * profile and records (BP-01), with every brand mapped to its generic name
 * and strength (BP-02) so a doctor in another country can read it (BP-03).
 */
export function PackSheet({ person, records, purpose, lang, now }: PackSheetProps) {
  const { i18n } = useTranslation()
  const t = i18n.getFixedT(lang)
  const titleId = useId()
  const pack = buildPack(records)
  const date = (iso: string) => formatDate(iso, lang)
  const none = <p className="text-muted">{t('pack.sheet.none')}</p>
  const age = ageOf(person.birthDate, now)
  const verifiedOn = records.find((r) => r.id === person.bloodGroupVerifiedBy)?.date

  return (
    <article lang={lang} aria-labelledby={titleId} className={cn('bp-sheet @container space-y-6 text-[0.92rem] leading-[1.6] text-ink', SHEET)}>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b-2 border-ink pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <DoelMark size={44} />
          <div className="min-w-0">
            <h2 id={titleId} className="lp-display text-[calc(1.75rem*var(--lp-damp))]">
              {t('pack.sheet.name')}
            </h2>
            <p className="text-[1.05em] font-semibold">{t(`pack.sheet.purpose.${purpose}`)}</p>
          </div>
        </div>
        <p className="text-[0.82rem] text-muted @2xl:text-end">
          <span className="block font-semibold text-ink">
            {t('pack.sheet.generated', { date: formatDate(now, lang, { day: 'numeric', month: 'long', year: 'numeric' }) })}
          </span>
          {t('pack.sheet.preparedBy')}
        </p>
      </header>

      <Section title={t('pack.sheet.patient')}>
        <p className="lp-display text-[calc(2rem*var(--lp-damp))]">{person.name[lang]}</p>
        <dl className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,8rem),1fr))] gap-x-6 gap-y-2 @2xl:grid-cols-[1.1fr_0.8fr_0.8fr_1fr_1.9fr]">
          {[
            { term: t('pack.sheet.born'), value: <time dateTime={person.birthDate}>{date(person.birthDate)}</time> },
            {
              term: t('pack.sheet.age'),
              value:
                age.y >= 3
                  ? t('family.ageYears', { y: formatNumber(age.y, lang) })
                  : t('family.age', { y: formatNumber(age.y, lang), m: formatNumber(age.m, lang) }),
            },
            { term: t('pack.sheet.sexLabel'), value: t(`pack.sheet.sex.${person.sex}`) },
            { term: t('pack.sheet.city'), value: person.city[lang] },
          ].map(({ term, value }) => (
            <div key={term}>
              <dt className="text-[0.82rem] text-muted">{term}</dt>
              <dd className="font-semibold tabular">{value}</dd>
            </div>
          ))}
          <div className="col-span-full @2xl:col-span-1">
            <dt className="text-[0.82rem] text-muted">{t('pack.sheet.bloodGroup')}</dt>
            <dd>
              <span lang="en" className="font-semibold">
                {person.bloodGroup}
              </span>
              <span className="mt-0.5 flex items-start gap-1 text-[0.82rem] leading-snug text-muted">
                {verifiedOn ? <BadgeCheck className="mt-[0.15em] size-[1.1em] shrink-0 text-brand-strong" aria-hidden /> : null}
                {verifiedOn ? t('pack.sheet.bloodVerified', { date: date(verifiedOn) }) : t('pack.sheet.bloodUnverified')}
              </span>
            </dd>
          </div>
        </dl>
      </Section>

      <div className="grid gap-x-8 gap-y-6 @2xl:grid-cols-2">
        <Section title={t('pack.sheet.conditions')}>
          {person.conditions.length ? (
            <ul className="space-y-0.5 font-semibold">
              {person.conditions.map((c) => (
                <li key={c.en}>{c[lang]}</li>
              ))}
            </ul>
          ) : (
            none
          )}
        </Section>
        <Section title={t('pack.sheet.allergies')}>
          {person.allergies.length ? (
            <ul className="space-y-0.5 font-semibold">
              {person.allergies.map((a) => (
                <li key={a.en} className="flex items-start gap-1.5">
                  <TriangleAlert className="mt-[0.25em] size-[1.05em] shrink-0" aria-hidden />
                  {a[lang]}
                </li>
              ))}
            </ul>
          ) : (
            none
          )}
        </Section>
      </div>

      <Section
        title={t('pack.sheet.medicines')}
        note={
          pack.latestRx &&
          t('pack.sheet.medicinesFrom', { date: date(pack.latestRx.date), by: pack.latestRx.provider[lang] })
        }
      >
        {pack.medicines.length ? (
          <>
            <Table
              label={t('pack.sheet.medicines')}
              grid={MEDICINE_GRID}
              full={[0, 1]}
              columns={[t('pack.sheet.brand'), t('pack.sheet.generic'), t('pack.sheet.dose'), t('pack.sheet.food'), t('pack.sheet.since')]}
              rows={pack.medicines.map(({ medicine, since }) => ({
                key: medicine.id,
                cells: [
                  <span className="flex flex-wrap items-center gap-x-2.5">
                    {/* exactly as printed on the box, so it can be matched to the strip in the patient's hand */}
                    <span lang="en" className="text-[1.05em] font-semibold">
                      {medicine.brand}
                    </span>
                    {medicine.registryVerified && (
                      <span className="inline-flex items-center gap-1 text-[0.78rem] font-semibold text-brand-strong">
                        <BadgeCheck className="size-[1.15em] shrink-0" aria-hidden />
                        {t('detail.verified')}
                      </span>
                    )}
                  </span>,
                  <span lang="en" className="font-semibold tabular">
                    {medicine.generic} {medicine.strength}
                  </span>,
                  // An unusual pattern that cannot be put into words is shown as written.
                  <span className="tabular">{scheduleWords(medicine.pattern, lang) || medicine.pattern}</span>,
                  t(`detail.food.${medicine.food}`),
                  <time dateTime={since} className="tabular">
                    {formatDate(since, lang, { month: 'short', year: 'numeric' })}
                  </time>,
                ],
              }))}
            />
            <p className="mt-2 flex items-start gap-1.5 text-[0.82rem] leading-snug text-muted">
              <Info className="mt-[0.15em] size-[1.1em] shrink-0" aria-hidden />
              {t('pack.sheet.registryNote')}
            </p>
          </>
        ) : (
          none
        )}
      </Section>

      <Section title={t('pack.sheet.results')}>
        {pack.results.length ? (
          <Table
            label={t('pack.sheet.results')}
            grid={RESULT_GRID}
            full={[0, 5]}
            columns={[
              t('pack.sheet.test'),
              t('pack.sheet.latest'),
              t('pack.sheet.reading'),
              t('pack.sheet.reference'),
              t('pack.sheet.date'),
              t('pack.sheet.previous'),
            ]}
            rows={pack.results.map(({ value, date: on, previous }) => {
              const Flag = FLAG_ICON[value.flag]
              // "8.1%" sits tight; every other unit takes a space ("2.6 mIU/L").
              const number = (n: number) => (
                <>
                  {labNumber(n, lang)}
                  {value.unit === '%' ? '%' : <span lang="en"> {value.unit}</span>}
                </>
              )
              return {
                key: value.id,
                cells: [
                  <span className="font-semibold">{value.label[lang]}</span>,
                  <span className="font-semibold tabular">{number(value.value)}</span>,
                  // An arrow or a tick beside the word: never colour alone (AX-02).
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Flag className="size-[1.1em] shrink-0" aria-hidden />
                    {t(`detail.flag.${value.flag}`)}
                  </span>,
                  <span className="tabular">{value.reference[lang]}</span>,
                  <time dateTime={on} className="tabular">
                    {date(on)}
                  </time>,
                  previous ? (
                    <span className="tabular">
                      {number(previous.value)} <span className="text-muted">· {date(previous.date)}</span>
                    </span>
                  ) : (
                    <>
                      <span aria-hidden className="text-muted">
                        —
                      </span>
                      <span className="sr-only">{t('pack.sheet.noPrevious')}</span>
                    </>
                  ),
                ],
              }
            })}
          />
        ) : pack.reports.length ? null : (
          none
        )}

        {/* results written in words, such as an ultrasound, in full */}
        {pack.reports.length > 0 && (
          <div className={cn(pack.results.length > 0 && 'mt-4')}>
            <h4 className="text-[0.82rem] font-semibold text-muted">{t('pack.sheet.reports')}</h4>
            <ul className="mt-1.5 space-y-3">
              {pack.reports.map((record) => (
                <li key={record.id}>
                  <p className="font-semibold">
                    {record.title[lang]}{' '}
                    <span className="block font-normal text-muted @2xl:inline">
                      <span className="hidden @2xl:inline">· </span>
                      <time dateTime={record.date}>{date(record.date)}</time> · {record.provider[lang]}, {record.place[lang]}
                    </span>
                  </p>
                  <dl className="mt-0.5">
                    {record.findings?.map((f) => (
                      <div key={f.label.en} className="gap-x-4 @2xl:grid @2xl:grid-cols-[11rem_minmax(0,1fr)]">
                        <dt className="text-[0.82rem] text-muted @2xl:text-[1em]">{f.label[lang]}</dt>
                        <dd>{f.value[lang]}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Section title={t('pack.sheet.history')} note={t('pack.sheet.newestFirst')}>
        <ol className="divide-y divide-[var(--lp-line)] border-b border-[var(--lp-line)]">
          {pack.history.map((record) => (
            <li
              key={record.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-0.5 py-1.5 @2xl:grid-cols-[6.5rem_11rem_minmax(0,1fr)]"
            >
              <time dateTime={record.date} className="order-2 text-muted tabular @2xl:order-none @2xl:text-ink">
                {date(record.date)}
              </time>
              <span className="flex min-w-0 items-center gap-2 font-semibold">
                <RecordGlyph type={record.type} size={14} />
                {t(`record.${record.type}`)}
              </span>
              <span className="order-3 col-span-full @2xl:order-none @2xl:col-span-1">
                {record.title[lang]}
                {record.stay ? ` · ${t('detail.days', { n: formatNumber(record.stay.days, lang) })}` : ''}
                {record.vaccines ? `: ${record.vaccines.map((v) => v[lang]).join(', ')}` : ''}{' '}
                <span className="text-muted">
                  · {record.provider[lang]}, {record.place[lang]}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <footer className="space-y-1.5 border-t-2 border-ink pt-3 text-[0.82rem] leading-snug">
        {/* SP-01, SP-04: information, not a medical opinion */}
        <p className="font-semibold">{t('pack.sheet.closing')}</p>
        <p className="flex items-start gap-1.5 text-muted">
          <FlaskConical className="mt-[0.15em] size-[1.1em] shrink-0" aria-hidden />
          {t('app.prototype')} · {t('app.prototypeDetail')}
        </p>
      </footer>
    </article>
  )
}

/** The sheet while its records load: the same paper, with grey bars where the sections go. */
export function PackSheetSkeleton() {
  return (
    <div aria-hidden className={cn('space-y-6', SHEET)}>
      <Skeleton className="h-14 w-2/3" />
      <Skeleton className="h-24" />
      <Skeleton className="h-40" />
      <Skeleton className="h-40" />
      <Skeleton className="h-56" />
    </div>
  )
}
