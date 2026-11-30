import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Eyebrow, serif title and an optional line under it, as on the landing page. */
export function PageHeader({
  eyebrow,
  title,
  sub,
  actions,
  className,
  id,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  sub?: ReactNode
  actions?: ReactNode
  className?: string
  id?: string
}) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className="min-w-0 max-w-3xl">
        {eyebrow ? (
          <p className="lp-eyebrow inline-flex items-center gap-2">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            {eyebrow}
          </p>
        ) : null}
        <h1 id={id} className="lp-display lp-title mt-2">
          {title}
        </h1>
        {sub ? <div className="mt-3 text-[1.05rem] leading-relaxed text-muted">{sub}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}
