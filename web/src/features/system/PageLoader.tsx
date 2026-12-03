import { useTranslation } from 'react-i18next'
import { LogoMark } from '@/components/brand/BrandMark'

/** Shown while a lazily loaded screen downloads. */
export function PageLoader() {
  const { t } = useTranslation()
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-live="polite">
      <LogoMark size={56} className="animate-pulse" />
      <span className="sr-only">{t('app.loading')}</span>
    </div>
  )
}
