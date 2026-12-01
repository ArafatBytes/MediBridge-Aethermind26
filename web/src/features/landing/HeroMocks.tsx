import {
  BadgeCheck,
  BellRing,
  Check,
  Droplet,
  HeartPulse,
  House,
  Moon,
  Phone,
  Sunrise,
  Users,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import { Doel } from '@/components/brand/Doel'
import { PEOPLE } from '@/data/mock/people'
import type { RecordType } from '@/data/types'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber } from '@/lib/format'
import { COPY } from './copy'

/* Everything here is a picture of the app (the stage carries one accessible
   description), so sizes are in px: the picture keeps its proportions at any
   text size, like a screenshot would. */

const GLYPH_FILL: Record<RecordType, string> = {
  rx: 'var(--mb-rx)',
  lab: 'var(--mb-lab)',
  stay: 'var(--mb-stay)',
  vax: 'var(--mb-vax)',
  visit: 'var(--mb-linked)',
}

/** A record glyph drawn straight into a parent SVG (Figure 1 shapes). */
export function MiniGlyph({ type, x, y, r = 7, ring = false }: { type: RecordType; x: number; y: number; r?: number; ring?: boolean }) {
  const fill = GLYPH_FILL[type]
  const common = { fill, stroke: 'var(--mb-surface)', strokeWidth: 2 }
  return (
    <g>
      {ring ? <circle cx={x} cy={y} r={r + 6} fill="none" stroke="var(--mb-ink)" strokeWidth={1.6} /> : null}
      {type === 'rx' ? <circle cx={x} cy={y} r={r} {...common} /> : null}
      {type === 'lab' ? <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx={2} {...common} /> : null}
      {type === 'stay' ? (
        <polygon points={`${x},${y - r - 2} ${x + r + 2},${y} ${x},${y + r + 2} ${x - r - 2},${y}`} {...common} />
      ) : null}
      {type === 'vax' ? <polygon points={`${x},${y - r - 1} ${x + r + 1},${y + r} ${x - r - 1},${y + r}`} {...common} /> : null}
    </g>
  )
}

function Pills({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn('flex gap-[3px]', className)}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="h-[7px] w-[14px] rounded-full bg-current" />
      ))}
    </span>
  )
}

function Ring({ value, total, size = 44 }: { value: number; total: number; size?: number }) {
  const lang = useLang()
  const r = (size - 6) / 2
  const c = 2 * Math.PI * r
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--mb-line-soft)" strokeWidth={5} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--mb-brand)"
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / total)}
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-ink tabular">
        {formatNumber(value, lang)}/{formatNumber(total, lang)}
      </span>
    </span>
  )
}

/** Rima's phone: the Home screen, drawn at phone scale. */
export function PhoneMock() {
  const L = useLocalized()
  const lang = useLang()
  const today = formatDate(new Date(), lang, { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <div className="relative w-[268px] rounded-[44px] bg-[#0d1c1c] p-[9px] shadow-[0_2px_0_1px_rgb(255_255_255/0.08)_inset,0_50px_90px_-30px_rgb(11_60_60/0.55),0_20px_40px_-20px_rgb(0_0_0/0.4)]">
      {/* side buttons */}
      <span className="absolute -left-[3px] top-[110px] h-[46px] w-[3px] rounded-l bg-[#0d1c1c]" />
      <span className="absolute -right-[3px] top-[140px] h-[64px] w-[3px] rounded-r bg-[#0d1c1c]" />
      <div className="relative h-[540px] overflow-hidden rounded-[36px] bg-bg">
        {/* status bar + island */}
        <div className="flex items-center justify-between px-6 pt-3 text-[11px] font-semibold text-ink">
          <span className="tabular" lang="en">
            9:41
          </span>
          <span className="absolute left-1/2 top-2.5 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-[#0d1c1c]" />
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-[2px]">
              {[4, 6, 8, 10].map((h) => (
                <span key={h} className="w-[3px] rounded-[1px] bg-ink" style={{ height: h }} />
              ))}
            </span>
            <span className="ms-1 h-[10px] w-[20px] rounded-[3px] border border-ink/60 p-[1px]">
              <span className="block h-full w-[70%] rounded-[1px] bg-ink" />
            </span>
          </span>
        </div>

        <div className="space-y-2.5 px-3.5 pt-4">
          {/* header */}
          <div className="flex items-center gap-2.5 px-1">
            <span
              className="grid size-9 place-items-center rounded-full text-[14px] font-bold text-on-brand"
              style={{ background: 'linear-gradient(135deg, var(--mb-brand), #14a394)' }}
            >
              {L(PEOPLE.rima.shortName).slice(0, 1)}
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[13.5px] font-semibold text-ink">{L(COPY.phone.greeting)}</span>
              <span className="block truncate text-[10.5px] text-muted">{today}</span>
            </span>
            <span className="relative grid size-8 place-items-center rounded-full bg-surface shadow-1">
              <BellRing className="size-4 text-ink" />
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-danger ring-2 ring-surface" />
            </span>
          </div>

          {/* missed-dose alert */}
          <div className="flex items-center gap-2.5 rounded-[18px] border border-danger/20 bg-danger-soft p-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-danger text-surface">
              <HeartPulse className="size-4" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[11.5px] font-semibold text-ink">{L(COPY.phone.alertTitle)}</span>
              <span className="block truncate text-[10px] text-muted">{L(COPY.phone.alertBody)}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-danger px-2.5 py-1 text-[10px] font-semibold text-surface">
              <Phone className="size-3" />
              {L(COPY.phone.call)}
            </span>
          </div>

          {/* today's doses */}
          <div className="rounded-[18px] bg-surface p-3 shadow-1">
            <div className="flex items-center justify-between gap-2">
              <span className="leading-tight">
                <span className="block text-[12.5px] font-semibold text-ink">{L(COPY.phone.dosesTitle)}</span>
                <span className="block text-[10px] text-muted">{L(COPY.phone.week)}</span>
              </span>
              <Ring value={12} total={14} />
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="flex items-center gap-2 rounded-[12px] bg-surface-2 p-2">
                <span className="grid size-7 place-items-center rounded-[9px] bg-accent-soft text-accent-strong">
                  <Sunrise className="size-4" />
                </span>
                <span className="flex-1 leading-tight">
                  <span className="block text-[11px] font-semibold text-ink">{L(COPY.phone.morning)}</span>
                  <Pills n={4} className="mt-1 text-rx" />
                </span>
                <span className="flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand-strong">
                  <Check className="size-3" strokeWidth={3} />
                  {L(COPY.phone.taken)}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-[12px] bg-surface-2 p-2">
                <span className="grid size-7 place-items-center rounded-[9px] bg-info-soft text-info">
                  <Moon className="size-4" />
                </span>
                <span className="flex-1 leading-tight">
                  <span className="block text-[11px] font-semibold text-ink">{L(COPY.phone.night)}</span>
                  <Pills n={2} className="mt-1 text-rx" />
                </span>
                <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold text-muted">
                  {L(COPY.phone.upcoming)}
                </span>
              </div>
            </div>
          </div>

          {/* vaccine */}
          <div className="flex items-center gap-2.5 rounded-[18px] bg-surface p-2.5 shadow-1">
            <span className="grid size-8 place-items-center rounded-[10px] bg-vax-soft">
              <svg viewBox="0 0 24 24" className="size-5">
                <polygon points="12,4 21,19.5 3,19.5" fill="var(--mb-vax)" />
              </svg>
            </span>
            <span className="flex-1 text-[11.5px] font-semibold text-ink">{L(COPY.phone.vaccine)}</span>
            <span className="rounded-full bg-vax-soft px-2 py-0.5 text-[10px] font-semibold text-ink">{L(COPY.phone.vaccineWhen)}</span>
          </div>
        </div>

        {/* tab bar */}
        <div className="absolute inset-x-0 bottom-0 border-t border-line-soft bg-surface/90 px-4 pb-4 pt-2 backdrop-blur">
          <div className="flex justify-between">
            {[House, HeartPulse, Users, Droplet].map((Icon, i) => (
              <span
                key={i}
                className={cn('flex w-12 flex-col items-center gap-0.5 text-[9px] font-medium', i === 0 ? 'text-brand' : 'text-muted')}
              >
                <Icon className="size-[18px]" strokeWidth={i === 0 ? 2.4 : 2} />
                {L(COPY.phone.tabs[i])}
              </span>
            ))}
          </div>
          <span className="mx-auto mt-2 block h-1 w-24 rounded-full bg-ink/80" />
        </div>
      </div>
    </div>
  )
}

/** Floating card: Abba's timeline with the lab report's chain lit up. */
export function TimelineFloat() {
  const L = useLocalized()
  const nodes: { type: RecordType; x: number }[] = [
    { type: 'rx', x: 22 },
    { type: 'lab', x: 64 },
    { type: 'stay', x: 116 },
    { type: 'rx', x: 146 },
    { type: 'vax', x: 196 },
    { type: 'lab', x: 252 },
    { type: 'rx', x: 288 },
  ]
  const y = 52
  return (
    <div className="lp-glass w-[330px] rounded-[22px] p-4">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold">{L(COPY.float.timelineTitle)}</span>
        <span className="flex gap-1">
          {(['rx', 'lab', 'stay', 'vax'] as const).map((t) => (
            <svg key={t} width="14" height="14" viewBox="0 0 20 20">
              <MiniGlyph type={t} x={10} y={10} r={5} />
            </svg>
          ))}
        </span>
      </div>
      <svg viewBox="0 0 310 84" className="mt-2 w-full overflow-visible">
        <line x1="6" x2="304" y1={y} y2={y} stroke="var(--mb-line)" strokeWidth="2" strokeLinecap="round" />
        <path d={`M116 ${y - 10} Q131 ${y - 34} 146 ${y - 9}`} fill="none" stroke="var(--mb-linked)" strokeWidth="1.6" />
        <path
          d={`M252 ${y - 9} Q270 ${y - 44} 288 ${y - 9}`}
          fill="none"
          stroke="var(--mb-accent)"
          strokeWidth="2.2"
          className="lp-march"
        />
        {nodes.map((n, i) => (
          <MiniGlyph key={i} type={n.type} x={n.x} y={y} ring={i === 5} />
        ))}
        {['2023', '2024', '2026'].map((yr, i) => (
          <text key={yr} x={[22, 131, 270][i]} y={y + 28} textAnchor="middle" fontSize="10" fill="var(--mb-muted)" fontWeight="600">
            {yr}
          </text>
        ))}
      </svg>
      <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[var(--lp-muted)]">
        <span className="h-[2px] w-4 rounded bg-accent" />
        {L(COPY.float.timelineNote)}
      </p>
    </div>
  )
}

export function TakenFloat() {
  const L = useLocalized()
  return (
    <div className="lp-glass flex w-[290px] items-center gap-3 rounded-[20px] p-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
        <Check className="size-5" strokeWidth={3} />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-[13px] font-semibold">{L(COPY.float.takenTitle)}</span>
        <span className="mt-0.5 block text-[11.5px] text-[var(--lp-muted)]">{L(COPY.float.takenWhen)}</span>
      </span>
    </div>
  )
}

export function LabFloat() {
  const L = useLocalized()
  // 4–10% scale; target band under 7%; marker at 8.1%.
  const pos = (v: number) => `${((v - 4) / 6) * 100}%`
  return (
    <div className="lp-glass w-[272px] rounded-[22px] p-4">
      <span className="flex items-center gap-2 text-[12px] font-semibold text-[var(--lp-muted)]">
        <svg width="14" height="14" viewBox="0 0 20 20">
          <MiniGlyph type="lab" x={10} y={10} r={6} />
        </svg>
        {L(COPY.float.labName)}
      </span>
      <span className="lp-display mt-1 block text-[40px] leading-none">{L(COPY.float.labValue)}</span>
      <div className="relative mt-3 h-2 rounded-full bg-[var(--lp-line)]">
        <span className="absolute inset-y-0 left-0 rounded-full bg-brand/35" style={{ width: pos(7) }} />
        <span
          className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[var(--lp-card-solid)] bg-accent shadow"
          style={{ left: pos(8.1) }}
        />
      </div>
      <p className="mt-2.5 text-[12px] leading-snug">{L(COPY.float.labPlain)}</p>
    </div>
  )
}

export function BloodFloat() {
  const L = useLocalized()
  const donors = [
    { hue: 205, letter: L({ bn: 'তা', en: 'T' }) },
    { hue: 172, letter: L({ bn: 'না', en: 'N' }) },
    { hue: 32, letter: L({ bn: 'শা', en: 'S' }) },
  ]
  return (
    <div className="lp-glass w-[290px] rounded-[22px] p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-[14px] bg-danger-soft text-danger">
          <Droplet className="size-5 fill-current" />
        </span>
        <span className="leading-tight">
          <span className="block text-[14px] font-semibold">{L(COPY.float.bloodTitle)}</span>
          <span className="mt-0.5 block text-[11.5px] text-[var(--lp-muted)]">{L(COPY.float.bloodWhere)}</span>
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-[14px] bg-[var(--lp-card-solid)] p-2">
        <span className="flex -space-x-2">
          {donors.map((d) => (
            <span
              key={d.hue}
              className="mb-avatar grid size-7 place-items-center rounded-full text-[10px] font-bold ring-2 ring-[var(--lp-card-solid)]"
              style={{ '--avatar-hue': d.hue } as CSSProperties}
            >
              {d.letter}
            </span>
          ))}
        </span>
        <span className="flex-1 text-[12px] font-semibold">{L(COPY.float.bloodFound)}</span>
        <BadgeCheck className="size-4 text-brand" />
      </div>
    </div>
  )
}

export function DoelBubble() {
  const L = useLocalized()
  return (
    <div className="flex items-end gap-1">
      <Doel pose="welcome" size={132} className="w-20 sm:w-28 lg:w-[132px]" />
      <span className="lp-card mb-12 hidden sm:block rounded-[16px] rounded-bl-[4px] px-3 py-2 text-[12.5px] font-semibold whitespace-nowrap">
        {L(COPY.float.doel)}
      </span>
    </div>
  )
}
