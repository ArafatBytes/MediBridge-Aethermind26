import { cn } from '@/lib/cn'

/** A placeholder shaped like the content that is loading. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('mb-skeleton rounded-md', className)} aria-hidden />
}
