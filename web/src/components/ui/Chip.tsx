import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'neutral' | 'brand' | 'accent' | 'danger' | 'info'

const tones: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-ink border-[var(--lp-line-strong)]',
  brand: 'bg-brand-soft text-brand-strong border-brand/25',
  accent: 'bg-accent-soft text-accent-strong border-accent/30',
  danger: 'bg-danger-soft text-danger border-danger/25',
  info: 'bg-info-soft text-info border-info/25',
}

export interface ChipProps extends ComponentPropsWithoutRef<'span'> {
  tone?: Tone
}

/** A small status label. Always pair the colour with an icon or words. */
export function Chip({ tone = 'neutral', className, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border-theme px-2.5 py-0.5 text-sm font-semibold leading-6',
        '[&_svg]:size-[1.15em] [&_svg]:shrink-0',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
