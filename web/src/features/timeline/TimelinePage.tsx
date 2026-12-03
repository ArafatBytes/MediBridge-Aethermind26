import { ArrowRight, Box, List, Plus, RotateCcw } from 'lucide-react'
import { ToggleGroup } from 'radix-ui'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { DoelBadge } from '@/components/brand/Doel'
import { LinkedArcGlyph, RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { PageHeader } from '@/components/layout/PageHeader'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useFamily, usePeople, useRecords } from '@/data/hooks'
import { SAMPLES } from '@/data/mock/samples'
import type { RecordType } from '@/data/types'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { useRecordText } from '@/features/records/recordText'
import { useSettings } from '@/state/settings'
import { TimelineGraph } from './TimelineGraph'
import { TrendCard } from './TrendCard'
import { VerticalTimeline } from './VerticalTimeline'

const TYPES: RecordType[] = ['rx', 'lab', 'stay', 'vax']

/** Screen 1 · The health timeline: the record a person owns (§3.1). */
export function TimelinePage() {
  const { typeLabel, monthYear, L, lang, t } = useRecordText()
  const [params, setParams] = useSearchParams()
  const family = useFamily()
  // Whose timeline opens first depends on who is signed in: Abba's for Rima, Nasima's for Shahed.
  const personId = params.get('p') ?? family.data?.focusPersonId ?? ''
  const people = usePeople()
  const records = useRecords(personId)
  // Simple Mode and very large text start on the list, which suits them better; the 3D graph is one tap away.
  const [view, setView] = useState<'timeline' | 'list'>(() => {
    const { simpleMode, textScale } = useSettings.getState()
    return simpleMode || textScale > 1.5 ? 'list' : 'timeline'
  })
  const [no3d, setNo3d] = useState(false)
  const graph = view === 'timeline' && !no3d
  const [hidden, setHidden] = useState<Set<RecordType>>(new Set())

  // A record just added on the Add-record screen arrives with a spring and a badge.
  const newId = params.get('new')
  const members = family.data?.members ?? []
  const person = people.data?.find((p) => p.id === personId)
  const all = useMemo(() => records.data ?? [], [records.data])
  const visible = useMemo(() => all.filter((r) => !hidden.has(r.type)), [all, hidden])
  const present = TYPES.filter((type) => all.some((r) => r.type === type))
  const owner = person ? L(person.forms.possessive) : ''
  // Wait for the header's own data too, so nothing above the timeline shifts once it has drawn.
  const loading = family.isPending || people.isPending || records.isPending || !personId
  const failed = family.isError || people.isError || records.isError
  // The prototype's only sample papers are Abba's: other families are told so, not promised a paper they cannot add.
  const hasSamples = members.some((m) => m.personId === SAMPLES[0].record.personId)

  const toggleType = (type: RecordType) =>
    setHidden((prev) => {
      const next = new Set(prev)
      if (next.has(type)) next.delete(type)
      else next.add(type)
      return next
    })

  return (
    <div className="space-y-6">
      <PageHeader
        companion={!failed && all.length ? (all.some((r) => r.id === newId) ? 'happy' : 'listening') : undefined}
        eyebrow={all.length > 0 ? t('timeline.subtitle', { n: formatNumber(all.length, lang), since: monthYear(all[0].date) }) : undefined}
        title={t('timeline.title', { of: owner })}
        actions={
          /* whose timeline: only worth asking when the family has more than one person */
          members.length > 1 && (
            <ToggleGroup.Root
              type="single"
              value={personId}
              onValueChange={(value) => {
                if (!value) return
                setHidden(new Set())
                setParams({ p: value }, { replace: true })
              }}
              aria-label={t('timeline.whose')}
              className="lp-glass flex flex-wrap gap-1 rounded-[28px] p-1"
            >
              {members.map((member) => {
                const p = people.data?.find((x) => x.id === member.personId)
                if (!p) return null
                return (
                  <ToggleGroup.Item
                    key={p.id}
                    value={p.id}
                    className="flex min-h-11 items-center gap-2 rounded-full py-1 pl-1 pr-4 font-semibold text-muted transition-colors hover:text-ink data-[state=on]:bg-[var(--lp-pill)] data-[state=on]:text-[var(--lp-on-pill)]"
                  >
                    <PersonAvatar person={p} size={34} />
                    {L(p.shortName)}
                  </ToggleGroup.Item>
                )
              })}
            </ToggleGroup.Root>
          )
        }
      />

      {failed ? (
        <Card className="grid place-items-center gap-4 px-5 py-14 text-center">
          <DoelBadge interactive size={112} pose="concerned" />
          <p className="max-w-sm text-lg">{t('add.timeline.loadError')}</p>
          <Button
            onClick={() => {
              void family.refetch()
              void people.refetch()
              void records.refetch()
            }}
          >
            <RotateCcw aria-hidden />
            {t('add.choose.retry')}
          </Button>
        </Card>
      ) : !loading && all.length === 0 ? (
        <Card className="grid place-items-center gap-4 px-5 py-14 text-center">
          <DoelBadge interactive size={112} />
          <h2 className="lp-display lp-h3">{t('add.timeline.emptyTitle', { of: owner })}</h2>
          <p className="max-w-md text-muted">{hasSamples ? t('add.timeline.emptyBody') : t('add.timeline.emptySamplesBody')}</p>
          <Button asChild>
            <Link to="/add">
              {hasSamples ? (
                <>
                  <Plus aria-hidden />
                  {t('shell.addRecord')}
                </>
              ) : (
                <>
                  {t('add.timeline.seeSamples')}
                  <ArrowRight aria-hidden />
                </>
              )}
            </Link>
          </Button>
        </Card>
      ) : (
        <Card className="space-y-5 p-4 sm:p-6">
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
                        ? 'border-[var(--lp-line-strong)] bg-surface text-ink shadow-1'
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
            {!no3d && (
              <ToggleGroup.Root
                type="single"
                value={view}
                onValueChange={(value) => value && setView(value as 'timeline' | 'list')}
                aria-label={t('timeline.view')}
                className="inline-flex rounded-full border-theme border-[var(--lp-line-strong)] bg-surface-2 p-1"
              >
                <ToggleGroup.Item
                  value="timeline"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold text-muted data-[state=on]:bg-[var(--lp-pill)] data-[state=on]:text-[var(--lp-on-pill)]"
                >
                  <Box className="size-4" aria-hidden />
                  {t('timeline.viewTimeline')}
                </ToggleGroup.Item>
                <ToggleGroup.Item
                  value="list"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold text-muted data-[state=on]:bg-[var(--lp-pill)] data-[state=on]:text-[var(--lp-on-pill)]"
                >
                  <List className="size-4" aria-hidden />
                  {t('timeline.viewList')}
                </ToggleGroup.Item>
              </ToggleGroup.Root>
            )}
          </div>

          {loading ? (
            <Skeleton className="h-[500px] rounded-[22px]" />
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-muted">{t('timeline.noneSelected')}</p>
          ) : graph ? (
            <TimelineGraph
              key={personId}
              records={visible}
              ownerPossessive={owner}
              newId={newId}
              onUnavailable={() => setNo3d(true)}
            />
          ) : (
            <>
              {no3d && <p className="text-sm text-muted">{t('timeline.no3d')}</p>}
              <VerticalTimeline records={visible} newId={newId} />
            </>
          )}

          {/* legend, as in Figure 1; the 3D stage carries its own */}
          {!graph && (
            <div className="border-t border-[var(--lp-line)] pt-4">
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
          )}
        </Card>
      )}

      {!loading && !failed && <TrendCard records={all} />}
    </div>
  )
}
