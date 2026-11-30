import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge must know our custom utilities. Otherwise it reads
 * `border-theme` (a border width) as a border colour and drops it whenever a
 * colour class like `border-line` follows.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'border-w': ['border-theme'],
      shadow: ['shadow-1', 'shadow-2', 'shadow-3'],
      'font-family': ['font-display', 'font-sans'],
    },
  },
})

/** Merge class names, letting later Tailwind classes override earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
