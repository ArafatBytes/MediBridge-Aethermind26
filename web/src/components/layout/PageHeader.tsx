import type { ReactNode } from 'react'
import { DoelPerch, type DoelPose } from '@/components/brand/Doel'
import { cn } from '@/lib/cn'

/** Eyebrow, serif title and an optional line under it, as on the landing page. */
export function PageHeader({
  eyebrow,
  companion,
  title,
  sub,
  actions,
  className,
  id,
}: {
  companion?: DoelPose
  eyebrow?: ReactNode
  title: ReactNode
  sub?: ReactNode
  actions?: ReactNode
  className?: string
  id?: string
}) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className={companion ? 'flex min-w-0 flex-[1_1_22rem] flex-wrap items-center gap-x-4 gap-y-1' : 'min-w-0 max-w-3xl'}>
        {companion && <DoelPerch className="doel-page-portrait" pose={companion} />}
        <div className={companion ? 'min-w-0 max-w-3xl flex-[1_1_14rem]' : undefined}>
          {eyebrow && (
            <p className="lp-eyebrow inline-flex items-center gap-2">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-accent" />
              {eyebrow}
            </p>
          )}
          <h1 id={id} className="lp-display lp-title mt-2">
            {title}
          </h1>
          {sub && <div className="mt-3 text-[1.05rem] leading-relaxed text-muted">{sub}</div>}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}
