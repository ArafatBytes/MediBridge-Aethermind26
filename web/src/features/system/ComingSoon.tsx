import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { DoelBadge } from '@/components/brand/Doel'
import { Button } from '@/components/ui/Button'

/** Holds a route until its screen lands this week; removed before submission. */
export function ComingSoon() {
  const { t } = useTranslation()
  return (
    <div className="grid place-items-center py-16 text-center">
      <div className="max-w-md space-y-4">
        <div className="flex justify-center">
          <DoelBadge interactive size={112} />
        </div>
        <h1 className="font-display text-3xl font-bold text-brand-strong">{t('comingSoon.title')}</h1>
        <p className="text-muted">{t('comingSoon.body')}</p>
        <Button asChild>
          <Link to="/home">{t('comingSoon.back')}</Link>
        </Button>
      </div>
    </div>
  )
}
