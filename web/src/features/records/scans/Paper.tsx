import { useId, type ReactNode } from 'react'

export const PAPER_W = 600
export const PAPER_H = 820

// A photographed document keeps its own colours in every theme, like any photo.
export const INK = '#20262e'
export const INK_SOFT = '#5b6470'
export const PRINT_FONT = "Arial, 'Helvetica Neue', Helvetica, sans-serif"
export const BANGLA_FONT = "'Hind Siliguri', 'Noto Sans Bengali', 'Nirmala UI', sans-serif"

/** Warm paper with a faint grain and a "SAMPLE" watermark: every scan is invented. A card passes a smaller `height`. */
export function Paper({ title, height = PAPER_H, children }: { title: string; height?: number; children: ReactNode }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox={`0 0 ${PAPER_W} ${height}`} className="h-auto w-full" role="img" aria-label={title}>
      <defs>
        <filter id={`grain-${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.06" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" mode="multiply" />
        </filter>
        <linearGradient id={`light-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#d9d2c3" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width={PAPER_W} height={height} fill="#fffdf7" />
      <rect width={PAPER_W} height={height} fill="#fffdf7" filter={`url(#grain-${id})`} />
      {children}
      {/* a soft fold and lighting, like a phone photo of folded paper */}
      <line x1="0" y1={height * 0.52} x2={PAPER_W} y2={height * 0.5} stroke="#d8d0bf" strokeWidth="1.2" opacity="0.7" />
      <rect width={PAPER_W} height={height} fill={`url(#light-${id})`} />
      <text
        x={PAPER_W / 2}
        y={height / 2}
        textAnchor="middle"
        transform={`rotate(-32 ${PAPER_W / 2} ${height / 2})`}
        fill="#b9b2a4"
        opacity="0.28"
        style={{ fontFamily: BANGLA_FONT, fontSize: 64, fontWeight: 700, letterSpacing: 0 }}
      >
        নমুনা · SAMPLE
      </text>
    </svg>
  )
}

/** A pen signature squiggle. */
export function Signature({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x} ${y} c 8 -18, 18 -20, 22 -4 s 6 14, 14 -2 s 10 -22, 18 -6 s 2 18, 12 6 s 14 -10, 26 -8`}
      fill="none"
      stroke="#1d3c8a"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.85"
    />
  )
}
