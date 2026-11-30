import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

/** Doel on a teal tile: the app icon, drawn from the proposal's artwork. */
export function DoelMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn('shrink-0', className)} aria-hidden>
      <rect width="64" height="64" rx="16" fill="var(--mb-brand)" />
      <g transform="translate(6.3 13.9) scale(0.615)">
        <polygon points="18.91,27.9 2.71,4.34 11.55,2.87 26.27,23.49" fill="var(--mb-on-brand)" />
        <ellipse cx="39.53" cy="30.85" rx="22.09" ry="16.2" fill="var(--mb-on-brand)" />
        <path
          d="M24.8 27.9C34.62 23 44.44 23.49 54.25 29.38"
          fill="none"
          stroke="var(--mb-brand)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <circle cx="60.15" cy="16.12" r="11.05" fill="var(--mb-on-brand)" />
        <circle cx="63.4" cy="13.9" r="2.2" fill="var(--mb-brand)" />
        <polygon points="69.72,14.65 80.76,17.6 69.72,20.54" fill="var(--mb-doel-accent)" />
        <path
          d="M36.58 45.58 35.11 55.89M45.42 45.58 46.89 55.89"
          stroke="var(--mb-doel-accent)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </svg>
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
