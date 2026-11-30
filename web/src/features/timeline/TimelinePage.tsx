import { List } from 'lucide-react'
import { ToggleGroup } from 'radix-ui'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { LinkedArcGlyph, RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { TimelineIcon } from '@/components/glyphs/TimelineIcon'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useFamily, usePeople, useRecords } from '@/data/hooks'
import type { RecordType } from '@/data/types'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { useRecordText } from '@/features/records/recordText'
import { HorizontalTimeline } from './HorizontalTimeline'
import { TrendCard } from './TrendCard'
import { VerticalTimeline } from './VerticalTimeline'

const TYPES: RecordType[] = ['rx', 'lab', 'stay', 'vax']

/** Screen 1 · The health timeline: the record a person owns (§3.1). */
export function TimelinePage() {
  const { typeLabel, monthYear, L, lang, t } = useRecordText()
  const [params, setParams] = useSearchParams()
  const personId = params.get('p') ?? 'abba'
  const family = useFamily()
  const people = usePeople()
  const records = useRecords(personId)
  const wide = useMediaQuery('(min-width: 48rem)')
  const [view, setView] = useState<'timeline' | 'list'>('timeline')
  const [hidden, setHidden] = useState<Set<RecordType>>(new Set())

  const person = people.data?.find((p) => p.id === personId)
  const all = useMemo(() => records.data ?? [], [records.data])
  const visible = useMemo(() => all.filter((r) => !hidden.has(r.type)), [all, hidden])
  const present = TYPES.filter((type) => all.some((r) => r.type === type))
  const owner = person ? L(person.forms.possessive) : ''

  const toggleType = (type: RecordType) =>
    setHidden((prev) => {
      const next = new Set(prev)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      return next
    })

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-strong sm:text-4xl">{t('timeline.title', { of: owner })}</h1>
          {all.length > 0 && (
            <p className="mt-1 text-muted">
              {t('timeline.subtitle', { n: formatNumber(all.length, lang), since: monthYear(all[0].date) })}
            </p>
          )}
        </div>

        {/* whose timeline */}
        <ToggleGroup.Root
          type="single"
          value={personId}
          onValueChange={(value) => {
            if (!value) return
            setHidden(new Set())
            setParams({ p: value }, { replace: true })
          }}
          aria-label={t('timeline.whose')}
          className="flex flex-wrap gap-2"
        >
          {(family.data?.members ?? []).map((member) => {
            const p = people.data?.find((x) => x.id === member.personId)
            if (!p) return null
            return (
              <ToggleGroup.Item
                key={p.id}
                value={p.id}
                className="flex items-center gap-2 rounded-full border-theme border-line bg-surface py-1 pl-1 pr-4 font-semibold text-muted transition-colors hover:text-ink data-[state=on]:border-brand data-[state=on]:bg-brand-soft data-[state=on]:text-brand-strong"
              >
                <PersonAvatar person={p} size={34} />
                {L(p.shortName)}
              </ToggleGroup.Item>
            )
          })}
        </ToggleGroup.Root>
      </header>

      <Card className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* type filters: the same shapes as the nodes */}
          <div role="group" aria-label={t('timeline.filters')} className="flex flex-wrap gap-2">
            {present.map((type) => {
              const on = !hidden.has(type)
              const count = all.filter((r) => r.type === type).length
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleType(type)}
                  className={cn(
                    'inline-flex min-h-10 items-center gap-2 rounded-full border-theme px-3 py-1.5 text-sm font-semibold transition-colors',
                    on
                      ? 'border-brand/40 bg-surface text-ink'
                      : 'border-dashed border-line bg-surface-2 text-muted line-through decoration-2',
                  )}
                >
                  <RecordGlyph type={type} size={16} />
                  {typeLabel(type)}
                  <span className="tabular rounded-full bg-surface-2 px-1.5 text-xs text-muted">{formatNumber(count, lang)}</span>
                </button>
              )
            })}
          </div>
          {wide && (
            <ToggleGroup.Root
              type="single"
              value={view}
              onValueChange={(value) => value && setView(value as 'timeline' | 'list')}
              aria-label={t('timeline.view')}
              className="inline-flex rounded-full border-theme border-line bg-surface p-1"
            >
              <ToggleGroup.Item
                value="timeline"
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold text-muted data-[state=on]:bg-brand data-[state=on]:text-on-brand"
              >
                <TimelineIcon className="size-4" />
                {t('timeline.viewTimeline')}
              </ToggleGroup.Item>
              <ToggleGroup.Item
                value="list"
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold text-muted data-[state=on]:bg-brand data-[state=on]:text-on-brand"
              >
                <List className="size-4" aria-hidden />
                {t('timeline.viewList')}
              </ToggleGroup.Item>
            </ToggleGroup.Root>
          )}
        </div>

        {records.isPending ? (
          <Skeleton className="h-72" />
        ) : visible.length === 0 ? (
          <p className="py-10 text-center text-muted">{t('timeline.noneSelected')}</p>
        ) : wide && view === 'timeline' ? (
          <HorizontalTimeline key={personId} records={visible} ownerPossessive={owner} />
        ) : (
          <VerticalTimeline records={visible} />
        )}

        {/* legend, as in Figure 1 */}
        <div className="border-t border-line-soft pt-4">
          <p className="sr-only">{t('timeline.legend')}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {TYPES.map((type) => (
              <li key={type} className="flex items-center gap-2">
                <RecordGlyph type={type} size={18} />
                {typeLabel(type)}
              </li>
            ))}
            <li className="flex items-center gap-2">
              <LinkedArcGlyph size={26} />
              {t('record.linked')}
            </li>
          </ul>
        </div>
      </Card>

      {!records.isPending && <TrendCard records={all} />}
    </div>
  )
}
