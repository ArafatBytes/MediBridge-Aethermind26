import { ArrowDown, Info, Ruler } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Sheet } from '@/components/ui/Sheet'
import type { LabValue } from '@/data/types'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { formatNumber } from '@/lib/format'

/** "Why this flag?": the value, the range it was measured against, and the rule's source (SUP-06, PL-04). */
export function FlagWhySheet({ value, onClose }: { value: LabValue | null; onClose: () => void }) {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const flag = value ? t(`detail.flag.${value.flag}`) : ''

  return (
    <Sheet open={value !== null} onOpenChange={(open) => !open && onClose()} title={t('flagWhy.title', { flag })}>
      {value && (
        <div className="space-y-6">
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 font-bold text-brand-strong">
              <Ruler className="size-[1.15em]" aria-hidden />
              {t('flagWhy.rule')}
            </h3>
            <div className="overflow-hidden rounded-lg border-theme border-line">
              <div className="bg-surface-2 p-4">
                <p className="text-sm font-semibold text-muted">{t('flagWhy.value')}</p>
                <p className="mt-0.5 text-2xl font-bold">
                  {L(value.label)} {formatNumber(value.value, lang, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                  <span className="text-base font-semibold text-muted" lang="en">
                    {' '}
                    {value.unit}
                  </span>
                </p>
              </div>
              <div className="flex justify-center border-y border-line-soft bg-surface py-1.5 text-muted" aria-hidden>
                <ArrowDown className="size-5" />
              </div>
              <div className={value.flag === 'normal' ? 'bg-brand-soft p-4' : 'bg-danger-soft p-4'}>
                <p className="text-sm font-semibold text-muted">{t('flagWhy.reference')}</p>
                <p className="mt-0.5 text-lg font-bold">{L(value.reference)}</p>
                <p className={value.flag === 'normal' ? 'mt-1 font-bold text-brand-strong' : 'mt-1 font-bold text-danger'}>
                  → {flag}
                </p>
              </div>
            </div>
            <p className="text-sm text-muted">{t('flagWhy.source')}</p>
          </section>
          <section className="space-y-1">
            <h3 className="font-bold text-brand-strong">{t('flagWhy.meaning')}</h3>
            <p>{L(value.meaning)}</p>
          </section>
          <p className="flex items-start gap-2 rounded-md bg-accent-soft p-3 text-sm font-semibold text-accent-strong">
            <Info className="mt-0.5 size-[1.15em] shrink-0" aria-hidden />
            {t('why.notAdvice')}
          </p>
        </div>
      )}
    </Sheet>
  )
}
