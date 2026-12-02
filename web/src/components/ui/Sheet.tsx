import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DoelPerch } from '@/components/brand/Doel'
import { cn } from '@/lib/cn'

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  /** Extra classes for the panel. */
  className?: string
}

/**
 * A panel that rises from the bottom on phones and slides in from the side on
 * larger screens. Focus is trapped inside and Escape closes it (Radix Dialog).
 * Sheets open from plain buttons, not Radix triggers, so the Sheet itself hands
 * focus back to whatever opened it when it closes (WCAG 2.4.3).
 */
export function Sheet({ open, onOpenChange, title, description, children, className }: SheetProps) {
  const { t } = useTranslation()
  const opener = useRef<HTMLElement | null>(null)
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="mb-overlay fixed inset-0 z-50 bg-[rgb(13_28_28/0.35)] backdrop-blur-sm" />
        <Dialog.Content
          onOpenAutoFocus={() => {
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          }}
          onCloseAutoFocus={(e) => {
            const back = opener.current
            if (back?.isConnected && (back.checkVisibility?.() ?? true)) {
              e.preventDefault()
              back.focus()
            }
          }}
          className={cn(
            'mb-sheet fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-[28px] border-theme border-[var(--lp-line)] bg-surface text-ink shadow-3',
            'sm:inset-y-3 sm:left-auto sm:right-3 sm:max-h-none sm:w-[min(calc(100vw-1.5rem),30rem)] sm:rounded-[28px]',
            className,
          )}
        >
          <div className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-line sm:hidden" aria-hidden />
          <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-3 sm:px-6 sm:pt-6">
            <div className="min-w-0">
              <Dialog.Title className="lp-display text-[calc(1.85rem*var(--lp-damp))] text-ink">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-0.5 text-sm text-muted">{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-center gap-1">
              <Dialog.Close
                className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--lp-line-strong)] text-ink transition-colors hover:bg-surface-2"
                aria-label={t('common.close')}
              >
                <X className="size-5" aria-hidden />
              </Dialog.Close>
              <DoelPerch kind="dialog" pose="listening" size={48} />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
