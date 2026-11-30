import type { CSSProperties } from 'react'
import type { Person } from '@/data/types'
import { useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('bn', { granularity: 'grapheme' }) : null

/** First visible character, keeping Bangla vowel signs attached (রি, not র). */
function initial(name: string) {
  if (segmenter) {
    const first = segmenter.segment(name)[Symbol.iterator]().next().value
    if (first) return first.segment
  }
  return name.charAt(0)
}

/** A person's initial on a soft tint. Monochrome and high contrast use neutral tones. */
export function PersonAvatar({ person, size = 40, className }: { person: Person; size?: number; className?: string }) {
  const L = useLocalized()
  const name = L(person.shortName)
  return (
    <span
      className={cn('mb-avatar grid shrink-0 place-items-center rounded-full font-display font-bold leading-none', className)}
      style={{ width: size, height: size, fontSize: size * 0.42, '--avatar-hue': person.hue } as CSSProperties}
      aria-hidden
    >
      {initial(name)}
    </span>
  )
}
