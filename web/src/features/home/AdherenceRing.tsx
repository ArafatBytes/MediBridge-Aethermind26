import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { useLang } from '@/i18n/useLocalized'
import { formatNumber } from '@/lib/format'

const R = 26
const CIRCUMFERENCE = 2 * Math.PI * R

/**
 * Weekly adherence (MED-05) as a ring that fills; the fraction is text, not colour alone.
 * `size` is px, or a CSS length such as "5rem" where the ring should grow with the text size.
 */
export function AdherenceRing({ taken, total, size = 76 }: { taken: number; total: number; size?: number | string }) {
  const { t } = useTranslation()
  const lang = useLang()
  const fraction = total ? taken / total : 0
  const label = t('home.adherenceLabel', { taken: formatNumber(taken, lang), total: formatNumber(total, lang) })

  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={R} fill="none" stroke="var(--mb-line-soft)" strokeWidth="7" />
        <motion.circle
          cx="32"
          cy="32"
          r={R}
          fill="none"
          stroke="var(--mb-brand)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - fraction) }}
          transition={{ duration: 1.1, ease: [0.2, 0, 0, 1], delay: 0.15 }}
        />
      </svg>
      <span className="tabular relative text-[0.95rem] font-bold leading-none text-brand-strong" aria-hidden>
        {formatNumber(taken, lang)}/{formatNumber(total, lang)}
      </span>
    </div>
  )
}
