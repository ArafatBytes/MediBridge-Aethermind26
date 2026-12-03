import { useTranslation } from 'react-i18next'
import mark from '@/assets/brand/doel-mark.webp'
import { cn } from '@/lib/cn'

/** The logo: Doel's portrait on a pale mint disc, cut from the mascot library (see Assets/README.md). */
export function DoelMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <img
      src={mark}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={cn('doel shrink-0 rounded-full', className)}
    />
  )
}

/** Logo lockup: the mark plus the name in the reader's language. */
export function BrandMark({ className }: { className?: string }) {
  const { t, i18n } = useTranslation()
  const isBangla = i18n.language === 'bn'
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <DoelMark size={36} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.15rem] font-bold text-brand-strong">{t('app.name')}</span>
        {/* Letter spacing and capitals only on the Latin name: never on Bangla. */}
        {isBangla ? (
          <span className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted" lang="en">
            MediBridge
          </span>
        ) : (
          <span className="mt-0.5 text-[0.8rem] font-semibold text-muted" lang="bn">
            মেডিব্রিজ
          </span>
        )}
      </span>
    </span>
  )
}
