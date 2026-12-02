import { Link } from 'react-router'
import { useLang } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { useSettings } from '@/state/settings'
import { DoelMark } from './BrandMark'

export function Wordmark({ to = '/', className }: { to?: string; className?: string }) {
  const lang = useLang()
  return (
    <Link to={to} className={cn('flex min-w-0 items-center gap-2.5 rounded-full', className)} aria-label="MediBridge, মেডিব্রিজ">
      <DoelMark size={34} className="shrink-0 rounded-[10px]" />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate text-[1.08rem] font-semibold tracking-[-0.01em]" lang="en">
          MediBridge
        </span>
        {lang === 'bn' ? (
          <span className="mt-1 truncate text-[0.72rem] font-medium text-[var(--lp-muted)]" lang="bn">
            মেডিব্রিজ
          </span>
        ) : null}
      </span>
    </Link>
  )
}

export function LangToggle({ className }: { className?: string }) {
  const lang = useLang()
  const update = useSettings((s) => s.update)
  return (
    <button
      type="button"
      onClick={() => update({ language: lang === 'bn' ? 'en' : 'bn' })}
      className={cn(
        'grid min-h-10 min-w-10 place-items-center rounded-full border border-[var(--lp-line-strong)] px-3 text-[0.9rem] font-semibold transition-colors hover:bg-[var(--lp-card-solid)]',
        className,
      )}
    >
      <span className="sr-only">{lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}</span>
      <span aria-hidden lang={lang === 'bn' ? 'en' : 'bn'}>
        {lang === 'bn' ? 'EN' : 'বাং'}
      </span>
    </button>
  )
}
