import {
  AudioLines,
  Baby,
  BellRing,
  Contrast,
  Droplet,
  Eye,
  FileText,
  GitCommitHorizontal,
  Languages,
  Pill,
  Users,
  Waves,
} from 'lucide-react'
import { useLocalized } from '@/i18n/useLocalized'
import { COPY } from './copy'

const ICONS = [GitCommitHorizontal, Languages, Pill, BellRing, Users, Droplet, Contrast, FileText, Eye, Waves, Baby, AudioLines]

/** The dark feature strip under the hero; pauses on hover and stops under reduced motion. */
export function Marquee() {
  const L = useLocalized()
  const items = COPY.marquee.map((label, i) => ({ label: L(label), Icon: ICONS[i] }))
  const row = (dup: boolean) =>
    items.map(({ label, Icon }) => (
      <li
        key={`${dup}-${label}`}
        aria-hidden={dup || undefined}
        className={dup ? 'lp-dup flex shrink-0 items-center' : 'flex shrink-0 items-center'}
      >
        <span className="flex items-center gap-2 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-[0.9rem] font-medium whitespace-nowrap text-white/90">
          <Icon aria-hidden className="size-4 text-[#5eead4]" />
          {label}
        </span>
        <span aria-hidden className="mx-2 size-1 rounded-full bg-white/25" />
      </li>
    ))
  return (
    <div className="relative z-10 -mt-24 px-4 sm:px-6">
      <div className="mx-auto max-w-[68rem] rounded-full bg-[#0d1c1c] p-2 shadow-[0_24px_60px_-24px_rgb(13_28_28/0.6)] ring-1 ring-white/10">
        <div className="lp-marquee overflow-hidden rounded-full">
          <ul className="lp-marquee-track">
            {row(false)}
            {row(true)}
          </ul>
        </div>
      </div>
    </div>
  )
}
