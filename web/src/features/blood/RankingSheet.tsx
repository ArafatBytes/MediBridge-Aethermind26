import { ArrowDown, CalendarClock, Info, ListOrdered, Scale } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { compatibleGroups, DONATION_GAP_DAYS } from '@/data/blood'
import type { BloodGroup } from '@/data/types'
import { groupText, useBloodText } from './parts'

const ORDER = ['order1', 'order2', 'order3', 'order4'] as const

/** "How donors are ranked": the exact rules behind the list, in plain words (SUP-06, BB-04, BB-05). */
export function RankingSheet({
  group,
  open,
  onOpenChange,
}: {
  group: BloodGroup
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t, num } = useBloodText()
  const heading = 'flex items-center gap-2 font-bold text-brand-strong'

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t('blood.rank.title')}>
      <div className="space-y-6">
        <section className="space-y-3">
          <h3 className={heading}>
            <Scale className="size-[1.15em]" aria-hidden />
            {t('blood.rank.compat')}
          </h3>
          {/* The row of the compatibility table that this search used. */}
          <div className="overflow-hidden rounded-lg border-theme border-line">
            <div className="bg-surface-2 p-4">
              <p className="text-sm font-semibold text-muted">{t('blood.rank.need')}</p>
              <p className="mt-0.5 text-2xl font-bold">
                <span lang="en">{groupText(group)}</span>
                <span className="text-base font-semibold text-muted"> · {t(`blood.groupName.${group}`)}</span>
              </p>
            </div>
            <div className="flex justify-center border-y border-line-soft bg-surface py-1.5 text-muted" aria-hidden>
              <ArrowDown className="size-5" />
            </div>
            <div className="bg-brand-soft p-4">
              <p className="text-sm font-semibold text-brand-strong">{t('blood.rank.canGive')}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {compatibleGroups(group).map((g) => (
                  <li
                    key={g}
                    className="rounded-full bg-surface px-3 py-1 text-[0.95rem] font-bold text-brand-strong ring-1 ring-brand/25"
                  >
                    <span lang="en" className="tabular">
                      {groupText(g)}
                    </span>
                    <span className="font-semibold"> · {t(`blood.groupName.${g}`)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className={heading}>
            <CalendarClock className="size-[1.15em]" aria-hidden />
            {t('blood.rank.gapHeading')}
          </h3>
          <p>{t('blood.rank.gap', { days: num(DONATION_GAP_DAYS) })}</p>
        </section>

        <section className="space-y-3">
          <h3 className={heading}>
            <ListOrdered className="size-[1.15em]" aria-hidden />
            {t('blood.rank.order')}
          </h3>
          <ol className="space-y-2">
            {ORDER.map((key, i) => (
              <li key={key} className="flex items-start gap-3 rounded-[16px] bg-surface-2 p-3 leading-snug">
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--lp-pill)] text-sm font-bold text-[var(--lp-on-pill)] tabular"
                >
                  {num(i + 1)}
                </span>
                <span className="min-w-0 pt-0.5">{t(`blood.rank.${key}`)}</span>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted">{t('blood.rank.source')}</p>
        </section>

        <p className="flex items-start gap-2 rounded-md bg-accent-soft p-3 text-sm font-semibold text-accent-strong">
          <Info className="mt-0.5 size-[1.15em] shrink-0" aria-hidden />
          {t('blood.rank.note')}
        </p>
        {/* A button at the end also lets keyboard users reach, and so scroll, the whole sheet. */}
        <Button variant="secondary" className="w-full" onClick={() => onOpenChange(false)}>
          {t('blood.ok')}
        </Button>
      </div>
    </Sheet>
  )
}
