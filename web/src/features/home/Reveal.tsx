import { motion, useReducedMotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

const EASE = [0.22, 1, 0.36, 1] as const

/** Cards rise and un-blur in order on arrival. */
export function Reveal({ index, children, className }: { index: number; children: ReactNode; className?: string }) {
  const reduced = useReducedMotionConfig()
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ delay: 0.06 * index, duration: 0.6, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
