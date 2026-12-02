import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { DoelBadge } from '@/components/brand/Doel'
import { Button } from '@/components/ui/Button'

/** A wrong address: Doel and one way back, in the app's look. */
export function NotFound() {
  const { t } = useTranslation()
  return (
    <main className="lp grid min-h-dvh place-items-center px-4 text-center">
      <div className="max-w-md space-y-4">
        <div className="flex justify-center">
          <DoelBadge interactive size={112} pose="concerned" />
        </div>
        <h1 className="lp-display lp-title">{t('notFound.title')}</h1>
        <p className="text-muted">{t('notFound.body')}</p>
        <Button asChild>
          <Link to="/">{t('notFound.home')}</Link>
        </Button>
      </div>
    </main>
  )
}
