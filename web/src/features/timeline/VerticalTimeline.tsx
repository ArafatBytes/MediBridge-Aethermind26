import { ArrowRight, Link2, Sparkles } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import type { HealthRecord } from '@/data/types'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { useRecordText } from '@/features/records/recordText'

/**
 * The timeline on phones, and the list view everywhere: newest first, grouped by
 * year, on a spine of the same record shapes. Each card already shows the
 * summary, so a tap opens the full record (the touch version of hover + click).
 * A record just added on the Add-record screen (`newId`) springs in with a badge.
 */
export function VerticalTimeline({ records, newId }: { records: HealthRecord[]; newId?: string | null }) {
  const { typeLabel, longDate, shortDate, L, lang, t } = useRecordText()
  const reduced = useReducedMotionConfig()
  const newRef = useRef<HTMLLIElement>(null)

  // On a phone the new record sits under the filters; bring it to the middle, clear of the toast.
  useEffect(() => {
    newRef.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }, [newId, reduced])
  const newestFirst = [...records].sort((a, b) => b.date.localeCompare(a.date))
  const years = [...new Set(newestFirst.map((r) => r.date.slice(0, 4)))]

  return (
    <ol className="space-y-6">
      {years.map((year) => (
        <li key={year}>
          <h3 className="lp-display mb-3 text-[1.9rem] leading-none">
            {formatNumber(Number(year), lang, { useGrouping: false })}
          </h3>
          <ol className="relative ml-3 space-y-3 border-l-[3px] border-line pl-7">
            {newestFirst
              .filter((r) => r.date.startsWith(year))
              .map((record, i) => {
                const ledTo = (record.ledTo ?? []).map((id) => records.find((r) => r.id === id)).filter(Boolean) as HealthRecord[]
                const isNew = record.id === newId
                return (
                  <motion.li
                    key={record.id}
                    ref={isNew ? newRef : undefined}
                    className="relative"
                    initial={isNew ? { opacity: 0, y: -18, scale: 0.9 } : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                    transition={isNew ? { type: 'spring', stiffness: 300, damping: 15, delay: 0.35 } : { delay: 0.04 * i, duration: 0.3 }}
                  >
                    <span className="absolute -left-[45px] top-4 grid size-8 place-items-center rounded-full bg-bg">
                      <RecordGlyph type={record.type} size={24} halo />
                    </span>
                    <Link
                      to={`/records/${record.id}`}
                      className={cn(
                        'group block rounded-lg border-theme border-[var(--lp-line)] bg-surface p-4 shadow-1 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-2 sm:p-5',
                        isNew && 'border-accent shadow-[0_0_0_5px_var(--mb-accent-soft)]',
                      )}
                    >
                      {isNew && (
                        <p className="mb-1.5 flex w-fit items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-bold text-accent-strong">
                          <Sparkles className="size-[1.1em]" aria-hidden />
                          {t('add.timeline.justAdded')}
                        </p>
                      )}
                      <p className="text-sm font-semibold text-muted">
                        {typeLabel(record.type)} · <time dateTime={record.date}>{longDate(record.date)}</time>
                      </p>
                      <p className="mt-0.5 text-[1.05rem] font-semibold leading-snug">{L(record.title)}</p>
                      <p className="mt-1 text-[0.95rem] leading-snug">{L(record.summary)}</p>
                      <p className="mt-1 text-sm text-muted">{L(record.place)}</p>
                      {ledTo.map((target) => (
                        <p key={target.id} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-strong">
                          <Link2 className="size-[1.1em]" aria-hidden />
                          {t('timeline.ledTo', { type: typeLabel(target.type), date: shortDate(target.date) })}
                        </p>
                      ))}
                      <ArrowRight
                        className="float-right -mt-6 size-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                        aria-hidden
                      />
                    </Link>
                  </motion.li>
                )
              })}
          </ol>
        </li>
      ))}
    </ol>
  )
}
