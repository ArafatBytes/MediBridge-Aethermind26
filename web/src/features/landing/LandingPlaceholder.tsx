import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BrandMark } from '@/components/brand/BrandMark'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { LanguageSwitch } from '@/features/accessibility/controls'

/** Temporary start page until the full landing page lands (Phase 1, step 2). */
export function LandingPlaceholder() {
  const { t } = useTranslation()
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <Card className="w-full max-w-xl space-y-6 p-6 text-center sm:p-8">
        <div className="flex justify-center">
          <BrandMark />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-brand-strong sm:text-4xl">{t('app.tagline')}</h1>
          <p className="text-lg text-muted">{t('app.promise')}</p>
        </div>
        <div className="space-y-2 rounded-md bg-accent-soft p-4">
          <p className="font-semibold text-accent-strong">{t('landing.comingTitle')}</p>
          <p className="text-ink">{t('landing.comingBody')}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/home">
              {t('landing.tryDemo')}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link to="/design">{t('landing.seeDesign')}</Link>
          </Button>
        </div>
        <LanguageSwitch />
      </Card>
    </main>
  )
}
