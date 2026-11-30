import { Moon, Sun, Sunrise } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLang } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { parsePattern } from './recordText'

const SLOTS = [
  { key: 'morning', Icon: Sunrise, on: 'bg-accent-soft text-accent-strong' },
  { key: 'noon', Icon: Sun, on: 'bg-accent-soft text-accent-strong' },
  { key: 'night', Icon: Moon, on: 'bg-info-soft text-info' },
] as const

function Pills({ count }: { count: number }) {
  const whole = Math.floor(count)
  const half = count % 1 !== 0
  return (
    <span className="flex items-center gap-0.5" aria-hidden>
      {Array.from({ length: whole }, (_, i) => (
        <svg key={i} viewBox="0 0 20 10" className="h-2.5 w-5">
          <rect x="0.5" y="0.5" width="19" height="9" rx="4.5" fill="currentColor" />
          <line x1="10" y1="1" x2="10" y2="9" stroke="var(--mb-surface)" strokeWidth="1.4" />
        </svg>
      ))}
      {half && (
        <svg viewBox="0 0 10 10" className="h-2.5 w-2.5">
          <path d="M5 0.5 A4.5 4.5 0 0 0 5 9.5 Z" fill="currentColor" />
        </svg>
      )}
    </span>
  )
}

/**
 * Doses as a sun, a midday sun and a moon with the number of tablets (EX-03),
 * so someone who cannot read can still follow the schedule.
 */
export function PictureSchedule({ pattern, size = 'md' }: { pattern: string; size?: 'sm' | 'md' }) {
  const { t } = useTranslation()
  const lang = useLang()
  const counts = parsePattern(pattern)
  const text = (n: number) => (n ? t('schedule.count', { n: formatNumber(n, lang) }) : t('schedule.none'))
  const label = t('schedule.label', { morning: text(counts[0]), noon: text(counts[1]), night: text(counts[2]) })

  return (
    <div role="img" aria-label={label} className={cn('grid grid-cols-3', size === 'sm' ? 'w-56 gap-1.5' : 'gap-2.5')}>
      {SLOTS.map(({ key, Icon, on }, i) => {
        const count = counts[i]
        return (
          <div
            key={key}
            aria-hidden
            className={cn(
              'flex flex-col items-center justify-center rounded-md text-center',
              size === 'sm' ? 'gap-0.5 px-1 py-1.5' : 'gap-1.5 px-2 py-3',
              count ? on : 'bg-surface-2 text-muted',
            )}
          >
            <Icon className={size === 'sm' ? 'size-5' : 'size-8'} strokeWidth={count ? 2.2 : 1.6} />
            <span className={cn('font-semibold leading-none', size === 'sm' ? 'text-[0.72rem]' : 'text-sm')}>
              {t(`schedule.${key}`)}
            </span>
            {count ? (
              <span className="flex flex-col items-center gap-1">
                <Pills count={count} />
                {size === 'md' && <span className="tabular text-sm font-bold">{text(count)}</span>}
              </span>
            ) : (
              <span className="text-sm font-bold leading-none">—</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
