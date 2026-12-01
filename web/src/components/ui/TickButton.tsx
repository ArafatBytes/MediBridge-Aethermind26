import { Check } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

interface TickButtonProps extends ComponentProps<'button'> {
  pressed: boolean
}

/**
 * The tick (signature moment 5, MED-04): a large round button whose check mark
 * springs in when it is pressed. Its children are the words under the circle,
 * and its accessible name. Under reduced motion the check simply appears.
 */
export function TickButton({ pressed, className, children, ...props }: TickButtonProps) {
  const reduced = useReducedMotionConfig()
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn('group inline-flex flex-col items-center gap-3 rounded-[28px] p-2 text-center aria-disabled:cursor-default', className)}
      {...props}
    >
      <span
        className={cn(
          'relative grid size-32 place-items-center rounded-full border-4 border-brand transition-[background-color,box-shadow,transform] duration-200 ease-out-soft',
          pressed
            ? 'bg-brand text-on-brand shadow-2'
            : 'bg-surface text-brand shadow-3 group-hover:bg-brand-soft group-active:scale-95',
        )}
      >
        {pressed ? (
          <>
            {!reduced && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full border-4 border-brand"
                initial={{ scale: 1, opacity: 0.7 }}
                animate={{ scale: 1.55, opacity: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            )}
            <motion.span
              className="grid place-items-center"
              initial={reduced ? false : { scale: 0.2, rotate: -35 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            >
              <Check className="size-16" strokeWidth={3} aria-hidden />
            </motion.span>
          </>
        ) : (
          // A faint check shows what the circle is for before it is pressed.
          <Check className="size-16 opacity-30" strokeWidth={3} aria-hidden />
        )}
      </span>
      <span className="text-[1.35rem] font-semibold leading-snug">{children}</span>
    </button>
  )
}
