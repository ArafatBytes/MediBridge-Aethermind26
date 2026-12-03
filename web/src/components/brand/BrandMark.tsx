import { useTranslation } from 'react-i18next'
import logo from '@/assets/brand/logo.svg'
import { cn } from '@/lib/cn'

/** The logo: a doel in its own dark-and-light markings, with a medical cross on its breast. The 3D Doel is the guide inside the app. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <img
      src={logo}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={cn('brand-logo shrink-0', className)}
    />
  )
}

/** Logo lockup: the mark plus the name in the reader's language. */
export function BrandMark({ className }: { className?: string }) {
  const { t, i18n } = useTranslation()
  const isBangla = i18n.language === 'bn'
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark size={36} />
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
