import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** A result of a check lands like a rubber stamp: the registry chip (TL-11), a lab flag (TL-12), a matched name. */
export function Stamp({ delay = 0, title, children }: { delay?: number; title?: string; children: ReactNode }) {
  return (
    <motion.span
      className="inline-flex"
      initial={{ opacity: 0, scale: 1.5, rotate: -10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 18, delay }}
      title={title}
    >
      {children}
    </motion.span>
  )
}
