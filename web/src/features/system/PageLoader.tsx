import { DoelMark } from '@/components/brand/BrandMark'

/** Shown while a lazily loaded screen downloads. */
export function PageLoader() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-live="polite">
      <DoelMark size={56} className="animate-pulse" />
      <span className="sr-only">Loading…</span>
    </div>
  )
}
