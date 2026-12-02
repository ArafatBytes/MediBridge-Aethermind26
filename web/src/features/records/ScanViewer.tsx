import { DoelPerch } from '@/components/brand/Doel'
import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import type { ComponentType } from 'react'
import { useTranslation } from 'react-i18next'

interface ScanViewerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  Scan: ComponentType<{ title: string }>
  title: string
}

/** The original document, full screen, scrollable on small phones. */
export function ScanViewer({ open, onOpenChange, Scan, title }: ScanViewerProps) {
  const { t } = useTranslation()
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="mb-overlay fixed inset-0 z-50 bg-black/75" />
        <Dialog.Content className="mb-overlay fixed inset-0 z-50 overflow-y-auto p-4 sm:p-8">
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Description className="sr-only">{title}</Dialog.Description>
          <Dialog.Close
            className="fixed right-4 top-4 z-10 grid size-12 place-items-center rounded-full bg-white text-black shadow-3"
            aria-label={t('common.close')}
          >
            <X className="size-6" aria-hidden />
          </Dialog.Close>
          <div className="fixed bottom-3 right-3 z-10 rounded-full bg-white/95 shadow-3">
            <DoelPerch kind="dialog" pose="listening" size={64} />
          </div>
          <div className="mx-auto max-w-3xl overflow-hidden rounded-md shadow-3">
            <Scan title={title} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
