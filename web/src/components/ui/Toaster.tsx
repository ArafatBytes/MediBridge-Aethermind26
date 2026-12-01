import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { useToasts, type ToastItem } from './toast'

const ICON = { neutral: Info, success: CircleCheck, danger: TriangleAlert }

function ToastCard({ item }: { item: ToastItem }) {
  const { t } = useTranslation()
  const dismiss = useToasts((s) => s.dismiss)
  const Icon = ICON[item.tone ?? 'neutral']

  useEffect(() => {
    const timer = setTimeout(() => dismiss(item.id), 6000)
    return () => clearTimeout(timer)
  }, [dismiss, item.id])

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className="pointer-events-auto flex items-start gap-3 rounded-lg border-theme border-line-soft bg-surface p-4 text-ink shadow-3"
    >
      <Icon
        className={cn(
          'mt-0.5 size-5 shrink-0',
          item.tone === 'success' && 'text-brand',
          item.tone === 'danger' && 'text-danger',
          (!item.tone || item.tone === 'neutral') && 'text-info',
        )}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{item.title}</p>
        {item.description && <p className="mt-0.5 text-sm text-muted">{item.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => dismiss(item.id)}
        className="-m-1 grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
        aria-label={t('common.close')}
      >
        <X className="size-4" aria-hidden />
      </button>
    </motion.li>
  )
}

export function Toaster() {
  const toasts = useToasts((s) => s.toasts)
  return (
    <div
      role="status"
      aria-live="polite"
      // While the guided tour's card is open it raises --mb-toast-bottom, so the two never overlap (features/tour/tour.css).
      className="pointer-events-none fixed inset-x-0 bottom-[var(--mb-toast-bottom,6rem)] z-[60] flex justify-center px-4 lg:bottom-[var(--mb-toast-bottom,1.5rem)] lg:justify-end lg:px-6"
    >
      <ul className="flex w-full max-w-md flex-col gap-2">
        <AnimatePresence initial={false}>
          {toasts.map((item) => (
            <ToastCard key={item.id} item={item} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
