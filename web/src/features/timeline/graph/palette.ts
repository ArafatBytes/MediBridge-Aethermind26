import type { CSSProperties } from 'react'
import type { RecordType } from '@/data/types'
import type { ThemeId } from '@/state/settings'

/** The app's own theme colours (styles/tokens.css) as plain values, because WebGL cannot read CSS variables. */
export interface StagePalette {
  /** A dark stage glows; a light one is shaded, like the app's glass cards. */
  dark: boolean
  record: Record<RecordType, string>
  /** Led-to links, and the today marker. */
  accent: string
  /** The time line and the dot field. */
  quiet: string
  /** Contents outside their reference range. */
  flagged: string
  ink: string
}

const LIGHT: StagePalette = {
  dark: false,
  record: { rx: '#0f766e', lab: '#d97706', stay: '#b91c1c', vax: '#1d4ed8', visit: '#0f766e' },
  accent: '#d97706',
  quiet: '#64748b',
  flagged: '#dc2626',
  ink: '#33475b',
}

const PALETTES: Record<ThemeId, StagePalette> = {
  default: LIGHT,
  dark: {
    dark: true,
    record: { rx: '#2dd4bf', lab: '#fbbf24', stay: '#f87171', vax: '#60a5fa', visit: '#e6efef' },
    accent: '#fbbf24',
    quiet: '#9db4b3',
    flagged: '#ff8a7a',
    ink: '#e6efef',
  },
  contrast: {
    dark: false,
    record: { rx: '#00504a', lab: '#8a4300', stay: '#8b0000', vax: '#002c8a', visit: '#00504a' },
    accent: '#6b3400',
    quiet: '#262626',
    flagged: '#8b0000',
    ink: '#000000',
  },
  'cvd-rg': {
    ...LIGHT,
    record: { rx: '#1497b8', lab: '#c77905', stay: '#660000', vax: '#030b63', visit: '#1497b8' },
    accent: '#c77905',
    flagged: '#660000',
  },
  'cvd-by': {
    ...LIGHT,
    record: { rx: '#0f2e2b', lab: '#db6906', stay: '#3d000f', vax: '#068eef', visit: '#0f2e2b' },
    accent: '#db6906',
    flagged: '#b3261e',
  },
  mono: {
    dark: false,
    record: { rx: '#111111', lab: '#4a4a4a', stay: '#6b6b6b', vax: '#8a8a8a', visit: '#111111' },
    accent: '#3d3d3d',
    quiet: '#6b6b6b',
    flagged: '#111111',
    ink: '#5c5c5c',
  },
}

export const stagePalette = (theme: ThemeId) => PALETTES[theme]

/** The app's studio light behind the graph, and the few glyph colours that have to match the 3D shapes. */
export function stageStyle(p: StagePalette): CSSProperties {
  return {
    background:
      'radial-gradient(55% 60% at 16% 22%, color-mix(in oklab, var(--lp-glow-1) 46%, transparent), transparent 72%), radial-gradient(50% 55% at 88% 82%, color-mix(in oklab, var(--lp-glow-2) 46%, transparent), transparent 72%), radial-gradient(45% 45% at 70% 8%, color-mix(in oklab, var(--lp-glow-3) 42%, transparent), transparent 72%), color-mix(in oklab, var(--mb-surface) 45%, var(--lp-bg))',
    '--mb-linked': p.accent,
    '--stage-flag': p.flagged,
  } as CSSProperties
}
