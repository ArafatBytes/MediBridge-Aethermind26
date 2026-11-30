import { Slot } from 'radix-ui'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'brand' | 'secondary' | 'ghost' | 'accent' | 'danger'
type Size = 'sm' | 'md' | 'lg'

// Labels may wrap and buttons grow taller, so nothing overflows at 200% text
// on a narrow phone (WCAG 1.4.10 Reflow).
const base =
  'inline-flex select-none items-center justify-center gap-2 rounded-full text-center font-semibold leading-tight ' +
  'transition-[background-color,box-shadow,color,transform,border-color] duration-200 ease-out-soft ' +
  'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0'

const variants: Record<Variant, string> = {
  // The dark ink pill from the approved landing page.
  primary:
    'bg-[var(--lp-pill)] text-[var(--lp-on-pill)] shadow-[0_10px_26px_-12px_rgb(13_28_28/0.6)] hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-14px_rgb(13_28_28/0.6)]',
  brand: 'bg-brand text-on-brand shadow-1 hover:bg-brand-hover hover:shadow-2',
  secondary:
    'border-theme border-[var(--lp-line-strong)] bg-[var(--lp-card)] text-ink backdrop-blur-md hover:bg-surface hover:border-[var(--lp-ink)]/30',
  ghost: 'text-ink hover:bg-[var(--lp-line)]',
  accent: 'bg-accent-bright text-on-accent shadow-1 hover:shadow-2 hover:brightness-[0.97]',
  danger: 'bg-danger text-on-brand shadow-1 hover:shadow-2 hover:brightness-110',
}

// Simple Mode makes every button a large, easy target (AX-05, WCAG 2.5.8).
const sizes: Record<Size, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-sm [&_svg]:size-4 simple:min-h-12 simple:px-5 simple:text-base',
  md: 'min-h-11 px-5 py-2 text-[0.95rem] [&_svg]:size-[1.15rem] simple:min-h-14 simple:px-6 simple:text-lg',
  lg: 'min-h-14 px-7 py-3 text-lg [&_svg]:size-5 simple:min-h-16 simple:px-8 simple:text-xl',
}

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: Variant
  size?: Size
  /** Render the child element (e.g. a router Link) with button styles. */
  asChild?: boolean
}

export function Button({ variant = 'primary', size = 'md', asChild = false, className, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  )
}
