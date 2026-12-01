import { ScanLine } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { SampleDocument } from '@/data/mock/samples'
import { SCANS } from '@/features/records/scans'
import { PAPER_W } from '@/features/records/scans/Paper'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'

const EASE = [0.22, 1, 0.36, 1] as const
/** On phones the paper shows through a window this tall (in paper units), which follows the reading. */
const PHONE_WINDOW = 400

interface PaperPaneProps {
  sample: SampleDocument
  /** The scan line is sweeping: the Ingest step (PL-01). */
  scanning: boolean
  /** Ids of the fields already lifted off the paper. */
  lifted: string[]
  /** The field being lifted or checked right now. */
  focus?: string
}

/** The sample paper as a card, with a scan line and a box around each field as it is found (signature moment 1). */
export function PaperPane({ sample, scanning, lifted, focus }: PaperPaneProps) {
  const { t } = useTranslation()
  const L = useLocalized()
  const reduced = useReducedMotionConfig()
  const wide = useMediaQuery('(min-width: 40rem)')
  const Scan = SCANS[sample.record.scan ?? '']
  const paperH = sample.paperHeight
  const windowH = wide ? paperH : Math.min(paperH, PHONE_WINDOW)
  const box = focus ? sample.regions[focus] : undefined
  // Slide the paper so the field in focus sits mid-window, without running past either edge.
  const offset = box ? Math.min(Math.max(box.y + box.h / 2 - windowH / 2, 0), paperH - windowH) : 0
  const percent = (part: number, whole: number) => `${(part / whole) * 100}%`

  return (
    // Beside the card the paper stays in view while the fields scroll, as on the record page (TL-10).
    <div className="lp-dots relative rounded-[20px] border-theme border-[var(--lp-line)] bg-surface-2 p-3 sm:sticky sm:top-24 sm:p-4">
      <div className="relative overflow-hidden rounded-[4px] shadow-2" style={{ aspectRatio: `${PAPER_W} / ${windowH}` }}>
        <motion.div
          className="absolute inset-x-0 top-0"
          animate={{ y: `-${(offset / paperH) * 100}%` }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {/* The drawing keeps its own paper colours in every theme; the boxes on it follow the person's theme. */}
          <Scan title={t('add.choose.scanAlt', { kind: L(sample.kind) })} />
          {Object.entries(sample.regions).map(([id, r]) => {
            const current = id === focus
            if (!current && !lifted.includes(id)) return null
            return (
              <motion.span
                key={id}
                aria-hidden
                className={cn(
                  'absolute rounded-[5px] border-2 transition-colors duration-300',
                  current ? 'border-accent bg-accent/20' : 'border-brand/45',
                )}
                style={{
                  left: percent(r.x, PAPER_W),
                  top: percent(r.y, paperH),
                  width: percent(r.w, PAPER_W),
                  height: percent(r.h, paperH),
                }}
                initial={{ opacity: 0, scale: 1.12 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: EASE }}
              />
            )
          })}
        </motion.div>

        {/* Down the page and back once, then it is done (2.5 s). Reduced motion gets a still tint instead. */}
        {scanning &&
          (reduced ? (
            <span aria-hidden className="absolute inset-0 bg-brand/10" />
          ) : (
            <motion.span
              aria-hidden
              className="absolute inset-0"
              initial={{ y: '-88%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 1.25, ease: 'easeInOut', repeat: 1, repeatType: 'reverse' }}
            >
              <span
                className="absolute inset-x-0 bottom-0 block h-16"
                style={{
                  background:
                    'linear-gradient(to bottom, transparent, color-mix(in oklab, var(--mb-brand) 26%, transparent) 80%, var(--mb-brand))',
                  boxShadow: '0 6px 18px color-mix(in oklab, var(--mb-brand) 45%, transparent)',
                }}
              />
            </motion.span>
          ))}
      </div>

      {scanning && (
        <p className="lp-glass absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[0.9rem] font-semibold">
          <ScanLine className="size-4 text-brand" aria-hidden />
          {t('add.journey.reading')}
        </p>
      )}
    </div>
  )
}
