import { BanknoteX, HandHeart, ShieldCheck } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import type { BloodGroup, Donor } from '@/data/types'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber } from '@/lib/format'
import { formatClock } from '@/lib/time'
import type { When } from './store'
import './blood.css'

const EASE = [0.22, 1, 0.36, 1] as const

/** "B−" with a true minus sign, which reads and looks unlike a hyphen. */
export const groupText = (group: BloodGroup) => group.replace('-', '−')

/** Sentences that put a blood group inside running text. */
type GroupKey =
  | 'blood.results.sub'
  | 'blood.donor.canGive'
  | 'blood.home.reqNeed'
  | 'blood.home.reqMatch'
  | 'blood.request.groupMismatch'

/** A sentence whose <g> parts are blood groups: they keep lang="en" inside Bangla text, as GroupTile does. */
export function GroupSentence({ k, values }: { k: GroupKey; values: Record<string, string> }) {
  return <Trans i18nKey={k} values={values} components={{ g: <span lang="en" /> }} />
}

/**
 * The shared Sheet opens without a Radix trigger, so on closing focus would fall
 * to <body> and send keyboard users back to the top (WCAG 2.4.3). Call the
 * returned function as a sheet opens; focus goes back there once it closes.
 */
export function useReturnFocus(open: boolean) {
  const opener = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (open || !opener.current) return
    opener.current.focus()
    opener.current = null
  }, [open])
  return () => {
    if (document.activeElement instanceof HTMLElement) opener.current = document.activeElement
  }
}

/** Shared words for both Blood Bridge screens: numbers, bags, distances, dates and "when". */
export function useBloodText() {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const num = (n: number) => formatNumber(n, lang)
  return {
    t,
    L,
    lang,
    num,
    bags: (n: number) => t(n === 1 ? 'blood.bagOne' : 'blood.bagMany', { n: num(n) }),
    km: (n: number) => t('blood.km', { n: num(n) }),
    longDate: (iso: string) => formatDate(iso, lang, { day: 'numeric', month: 'long', year: 'numeric' }),
    whenText: (when: When, time: string) =>
      when === 'asap'
        ? t('blood.request.asap')
        : t(when === 'today' ? 'blood.request.todayAt' : 'blood.request.tomorrowAt', { time: formatClock(time, lang) }),
  }
}

/** Sections rise and un-blur in order on arrival, as on the family dashboard. */
export function Rise({ i, children, className }: { i: number; children: ReactNode; className?: string }) {
  const reduced = useReducedMotionConfig()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ delay: i * 0.06, duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="lp-display lp-h3">
      {children}
    </h2>
  )
}

/** A blood group on a red tile. The group's name in words always sits nearby (AX-02). */
export function GroupTile({ group, className }: { group: BloodGroup; className?: string }) {
  return (
    <span
      lang="en"
      className={cn(
        'grid min-h-14 min-w-14 shrink-0 place-items-center rounded-[16px] bg-danger-soft px-2 font-display text-[1.35rem] font-bold leading-none text-danger tabular',
        className,
      )}
    >
      {groupText(group)}
    </span>
  )
}

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('bn', { granularity: 'grapheme' }) : null

/** A donor's initial on a soft tint, like the family avatars; Bangla vowel signs stay attached (তা, not ত). */
export function DonorAvatar({ donor, size = 44, className }: { donor: Donor; size?: number; className?: string }) {
  const name = useLocalized()(donor.name)
  const first = segmenter?.segment(name)[Symbol.iterator]().next().value?.segment ?? name.charAt(0)
  return (
    <span
      aria-hidden
      className={cn('mb-avatar grid shrink-0 place-items-center rounded-full font-display font-bold leading-none', className)}
      style={
        { width: size, height: size, fontSize: size * 0.42, '--avatar-hue': (donor.name.en.charCodeAt(0) * 37) % 360 } as CSSProperties
      }
    >
      {first}
    </span>
  )
}

const NOTE_ICON = { free: HandHeart, money: BanknoteX, screening: ShieldCheck, donor: ShieldCheck }

/** The promises that travel with every donor: free (BB-12), no money (BB-11), hospital screening still applies (BB-10). */
export function SafetyNotes({
  show = ['screening', 'money'],
  className,
}: {
  show?: (keyof typeof NOTE_ICON)[]
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <ul className={cn('space-y-2.5 text-[0.92rem] leading-snug', className)}>
      {show.map((key) => {
        const Icon = NOTE_ICON[key]
        return (
          <li key={key} className="flex items-start gap-2.5">
            <Icon aria-hidden className="mt-0.5 size-[1.2em] shrink-0 text-brand" />
            <span className="min-w-0">{t(`blood.safety.${key}`)}</span>
          </li>
        )
      })}
    </ul>
  )
}
