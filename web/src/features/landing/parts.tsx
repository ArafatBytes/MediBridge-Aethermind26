import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'
import type { Localized } from '@/data/types'
import { useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'

const EASE = [0.22, 1, 0.36, 1] as const

/** The dark pill with an arrow in a white circle, as in the reference sites. */
export function PillLink({
  to,
  children,
  tone = 'dark',
  size = 'md',
  className,
  arrow = true,
  ...rest
}: {
  to: string
  children: ReactNode
  tone?: 'dark' | 'light' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  arrow?: boolean
  className?: string
} & Omit<ComponentProps<typeof Link>, 'to' | 'className' | 'children'>) {
  const tones = {
    dark: 'bg-[var(--lp-pill)] text-[var(--lp-on-pill)] shadow-[0_10px_30px_-10px_rgb(13_28_28/0.55)] hover:shadow-[0_16px_36px_-12px_rgb(13_28_28/0.6)]',
    light: 'bg-white text-[#0d1c1c] shadow-[0_10px_30px_-10px_rgb(0_0_0/0.45)]',
    ghost:
      'border border-[var(--lp-line-strong)] bg-[var(--lp-card)] text-[var(--lp-ink)] backdrop-blur-md hover:bg-[var(--lp-card-solid)]',
  }
  const sizes = {
    sm: 'min-h-10 gap-2 ps-4 pe-1.5 text-[0.9rem]',
    md: 'min-h-12 gap-3 ps-5 pe-2 text-[0.98rem]',
    lg: 'min-h-14 gap-3 ps-6 pe-2 text-[1.05rem]',
  }
  const circle = { sm: 'size-7', md: 'size-8', lg: 'size-10' }
  const isHash = to.startsWith('#')
  const inner = (
    <>
      <span className="py-1.5">{children}</span>
      {arrow ? (
        <span
          aria-hidden
          className={cn(
            'grid shrink-0 place-items-center rounded-full transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5 group-hover:-rotate-45',
            circle[size],
            tone === 'dark' ? 'bg-[var(--lp-on-pill)] text-[var(--lp-pill)]' : 'bg-[var(--lp-pill)] text-[var(--lp-on-pill)]',
          )}
        >
          <ArrowRight className="size-[55%]" />
        </span>
      ) : null}
    </>
  )
  const classes = cn(
    'group inline-flex items-center rounded-full font-semibold transition-all duration-300 ease-out-soft hover:-translate-y-0.5 active:translate-y-0',
    !arrow && 'pe-5',
    tones[tone],
    sizes[size],
    className,
  )
  if (isHash) {
    return (
      <a href={to} className={classes}>
        {inner}
      </a>
    )
  }
  return (
    <Link to={to} className={classes} {...rest}>
      {inner}
    </Link>
  )
}

/** Fades and lifts content into view once, as it scrolls in. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'li' | 'section'
}) {
  const reduced = useReducedMotionConfig()
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={reduced ? false : { opacity: 0, y: 28, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </Comp>
  )
}

/** Eyebrow, serif title and an optional line under it. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  sub,
  align = 'center',
  className,
}: {
  id: string
  eyebrow: Localized
  title: Localized
  sub?: Localized
  align?: 'center' | 'start'
  className?: string
}) {
  const L = useLocalized()
  return (
    <Reveal className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      <p className="lp-eyebrow inline-flex items-center gap-2">
        <span aria-hidden className="size-1.5 rounded-full bg-accent" />
        {L(eyebrow)}
      </p>
      <h2 id={id} className="lp-display lp-h2 mt-4">
        {L(title)}
      </h2>
      {sub ? <p className="mt-5 text-[1.075rem] leading-relaxed text-[var(--lp-muted)]">{L(sub)}</p> : null}
    </Reveal>
  )
}

/** A serif headline revealed word by word; screen readers get the plain sentence. */
export function SplitHeadline({
  id,
  parts,
  className,
  delay = 0,
}: {
  id?: string
  parts: { text: string; em?: boolean; br?: boolean }[]
  className?: string
  delay?: number
}) {
  const reduced = useReducedMotionConfig()
  const words = parts.flatMap((part, p) =>
    part.text.split(' ').map((word, w, all) => ({ word, em: part.em, key: `${p}-${w}`, brAfter: part.br && w === all.length - 1 })),
  )
  return (
    <h1 id={id} className={className}>
      <span className="sr-only">{parts.map((p) => p.text).join(' ')}</span>
      <span aria-hidden>
        {words.map(({ word, em, key, brAfter }, i) => (
          <span key={key}>
            <motion.span
              className={cn('inline-block', em && 'lp-italic')}
              initial={reduced ? false : { opacity: 0, y: '0.35em', filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.07 }}
            >
              {word}
            </motion.span>
            {brAfter ? (
              <>
                {' '}
                <br className="max-sm:hidden" />
              </>
            ) : i < words.length - 1 ? (
              ' '
            ) : null}
          </span>
        ))}
      </span>
    </h1>
  )
}

export { EASE }
