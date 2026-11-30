import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

export function Card({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cn('rounded-lg border-theme border-[var(--lp-line)] bg-surface shadow-2', className)} {...props} />
}
