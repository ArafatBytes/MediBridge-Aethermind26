import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

export type RecordType = 'rx' | 'lab' | 'stay' | 'vax' | 'visit'

interface RecordGlyphProps {
  type: RecordType
  size?: number
  /** Adds an accessible name; otherwise the glyph is decorative. */
  title?: string
  /** Draws a ring in the surface colour so the glyph stands off a line. */
  halo?: boolean
  /** Dark outline used for the selected node (as in Figure 1). */
  selected?: boolean
  className?: string
}

/** The shape a record type always takes (Figure 1): never colour alone (AX-02). */
function Shape({ type, style, strokeWidth }: { type: RecordType; style?: CSSProperties; strokeWidth: number }) {
  switch (type) {
    case 'rx':
      return <circle cx="12" cy="12" r="8.25" style={style} strokeWidth={strokeWidth} />
    case 'lab':
      return <rect x="4.25" y="4.25" width="15.5" height="15.5" rx="1.75" style={style} strokeWidth={strokeWidth} />
    case 'stay':
      return <polygon points="12,2.6 21.4,12 12,21.4 2.6,12" style={style} strokeWidth={strokeWidth} strokeLinejoin="round" />
    case 'vax':
      return <polygon points="12,3.2 21.2,19.6 2.8,19.6" style={style} strokeWidth={strokeWidth} strokeLinejoin="round" />
    case 'visit':
      return <circle cx="12" cy="12" r="7.25" style={style} strokeWidth={strokeWidth} />
  }
}

export function RecordGlyph({ type, size = 20, title, halo = false, selected = false, className }: RecordGlyphProps) {
  const isVisit = type === 'visit'
  const fill = isVisit ? 'var(--mb-surface)' : `var(--mb-glyph-${type}-fill)`
  const stroke = isVisit ? 'var(--mb-rx)' : `var(--mb-${type})`

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn('shrink-0 overflow-visible', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {halo && <Shape type={type} strokeWidth={5} style={{ fill: 'var(--mb-surface)', stroke: 'var(--mb-surface)' }} />}
      {selected && <Shape type={type} strokeWidth={6.5} style={{ fill: 'none', stroke: 'var(--mb-ink)' }} />}
      <Shape
        type={type}
        strokeWidth={isVisit ? 3.4 : 2.4}
        style={{
          fill,
          stroke,
          strokeDasharray: type === 'vax' ? 'var(--mb-glyph-vax-dash)' : undefined,
        }}
      />
    </svg>
  )
}

/** The dashed arc that links related records on the timeline. */
export function LinkedArcGlyph({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 28 16" width={size} height={(size * 16) / 28} className={className} aria-hidden>
      <path
        d="M3 13 C 7 2, 21 2, 25 13"
        fill="none"
        stroke="var(--mb-linked)"
        strokeWidth="2"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
    </svg>
  )
}
