import type { CSSProperties } from 'react'
import type { RecordType } from '@/data/types'
import type { ThemeId } from '@/state/settings'

export interface StagePalette {
  record: Record<RecordType, string>
  /** Led-to links, and the today marker. */
  accent: string
  /** The time line and the dot field. */
  quiet: string
  /** Contents outside their reference range. */
  flagged: string
  ink: string
  backdrop: string
}

const STAGE: StagePalette = {
  record: { rx: '#2dd4bf', lab: '#fbbf24', stay: '#f87171', vax: '#60a5fa', visit: '#e6efef' },
  accent: '#fbbf24',
  quiet: '#9db4b3',
  flagged: '#ff8a7a',
  ink: '#e6efef',
  backdrop:
    'radial-gradient(60% 70% at 24% 30%, rgb(15 93 85 / 0.5), transparent 70%), radial-gradient(50% 60% at 84% 76%, rgb(107 61 18 / 0.34), transparent 70%), #07100f',
}

/**
 * The graph always sits on a dark stage, so each colour-safe theme needs bright versions of its record
 * colours. These were picked like the light ones, by simulating colour blindness: the closest pair is
 * at least ΔE00 30 apart, and every colour has 3.6:1 or more on the stage. Shape says the same thing.
 */
const PALETTES: Record<ThemeId, StagePalette> = {
  default: STAGE,
  dark: STAGE,
  contrast: { ...STAGE, quiet: '#ffffff', ink: '#ffffff', backdrop: '#000000' },
  'cvd-rg': {
    ...STAGE,
    record: { rx: '#67e8f9', lab: '#fde047', stay: '#c2413b', vax: '#6366f1', visit: '#e6efef' },
    flagged: '#fde047',
  },
  'cvd-by': {
    ...STAGE,
    record: { rx: '#5eead4', lab: '#fde047', stay: '#ef4444', vax: '#6366f1', visit: '#e6efef' },
  },
  mono: {
    record: { rx: '#ffffff', lab: '#d4d4d4', stay: '#a8a8a8', vax: '#8a8a8a', visit: '#ffffff' },
    accent: '#ffffff',
    quiet: '#a3a3a3',
    flagged: '#ffffff',
    ink: '#ffffff',
    backdrop: 'radial-gradient(60% 70% at 24% 30%, rgb(90 90 90 / 0.35), transparent 70%), #0b0b0b',
  },
}

export const stagePalette = (theme: ThemeId) => PALETTES[theme]

/** Dark-theme tokens come from `data-theme="dark"` on the stage; these match its glyphs to the 3D shapes. */
export function stageStyle(p: StagePalette): CSSProperties {
  const vars: Record<string, string> = {
    background: p.backdrop,
    '--mb-linked': p.accent,
    '--mb-accent': p.accent,
    '--mb-accent-strong': p.accent,
    '--stage-flag': p.flagged,
    '--mb-glyph-vax-dash': 'none',
  }
  for (const type of ['rx', 'lab', 'stay', 'vax'] as const) {
    vars[`--mb-${type}`] = p.record[type]
    vars[`--mb-glyph-${type}-fill`] = p.record[type]
  }
  return vars as CSSProperties
}
