import { ArrowDown, Scale, ShieldCheck, Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Sheet } from '@/components/ui/Sheet'
import type { Person } from '@/data/types'
import { useLocalized } from '@/i18n/useLocalized'

interface WhySheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  relative?: Person
}

/** "Why am I seeing this?": the exact rule row and the consent behind a reminder (SUP-06, HR-03, HR-04). */
export function WhySheet({ open, onOpenChange, relative }: WhySheetProps) {
  const { t } = useTranslation()
  const L = useLocalized()

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t('why.title')}>
      <div className="space-y-6">
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 font-bold text-brand-strong">
            <Scale className="size-[1.15em]" aria-hidden />
            {t('why.ruleHeading')}
          </h3>
          <div className="overflow-hidden rounded-lg border-theme border-line">
            <div className="bg-surface-2 p-4">
              <p className="text-sm font-semibold text-muted">{t('why.condition')}</p>
              <p className="mt-0.5 text-lg font-bold">{t('why.ruleCondition')}</p>
            </div>
            <div className="flex justify-center border-y border-line-soft bg-surface py-1.5 text-muted" aria-hidden>
              <ArrowDown className="size-5" />
            </div>
            <div className="bg-brand-soft p-4">
              <p className="text-sm font-semibold text-brand-strong">{t('why.reminder')}</p>
              <p className="mt-0.5 text-lg font-bold text-brand-strong">{t('why.ruleReminder')}</p>
            </div>
          </div>
          <p className="text-sm text-muted">{t('why.source')}</p>
        </section>

        <section className="space-y-2">
          <h3 className="flex items-center gap-2 font-bold text-brand-strong">
            <ShieldCheck className="size-[1.15em]" aria-hidden />
            {t('why.consentHeading')}
          </h3>
          <p>{t('why.consent', { name: relative ? L(relative.shortName) : '' })}</p>
        </section>

        <p className="flex items-start gap-2 rounded-md bg-accent-soft p-3 text-sm font-semibold text-accent-strong">
          <Info className="mt-0.5 size-[1.15em] shrink-0" aria-hidden />
          {t('why.notAdvice')}
        </p>
      </div>
    </Sheet>
  )
}
