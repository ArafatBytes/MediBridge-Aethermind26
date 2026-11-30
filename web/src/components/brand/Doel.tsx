import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

export type DoelPose = 'idle' | 'listening' | 'speaking' | 'happy' | 'concerned'

interface DoelProps {
  pose?: DoelPose
  /** Width in px; height follows the artwork's proportions. */
  size?: number
  /** Accessible name. Leave out when Doel is decorative. */
  title?: string
  /** Play the pose's motion. Ambient motion always stops within 5 s (WCAG 2.2.2). */
  animated?: boolean
  className?: string
}

// Rotation pivots in the artwork's own coordinates (viewBox units).
const pivot = (x: number, y: number): CSSProperties => ({ transformBox: 'view-box', transformOrigin: `${x}px ${y}px` })

/**
 * Doel (দোয়েল), the MediBridge companion: the magpie-robin from the team's
 * proposal artwork, rebuilt from its original vector paths.
 */
export function Doel({ pose = 'idle', size = 96, title, animated = true, className }: DoelProps) {
  const motion = animated ? pose : 'still'
  const headTilt = pose === 'listening' ? 'rotate(-9deg)' : pose === 'concerned' ? 'rotate(6deg)' : undefined

  return (
    <svg
      viewBox="-2 -6 100 66"
      width={size}
      height={(size * 66) / 100}
      className={cn('doel shrink-0 overflow-visible', className)}
      data-motion={motion}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g className="doel-bird">
        {/* tail */}
        <polygon
          className="doel-tail"
          style={pivot(22, 26)}
          points="18.91,27.9 2.71,4.34 11.55,2.87 26.27,23.49"
          fill="var(--mb-doel-body)"
        />
        {/* body, belly and wing stripe */}
        <ellipse cx="39.53" cy="30.85" rx="22.09" ry="16.2" fill="var(--mb-doel-body)" />
        <ellipse cx="42.47" cy="37.48" rx="16.2" ry="8.84" fill="var(--mb-doel-light)" />
        <path
          d="M24.8 27.9C34.62 23 44.44 23.49 54.25 29.38"
          fill="none"
          stroke="var(--mb-doel-light)"
          strokeWidth="2.95"
          strokeLinecap="round"
        />
        {/* legs */}
        <path
          d="M36.58 45.58 35.11 55.89M45.42 45.58 46.89 55.89"
          stroke="var(--mb-doel-accent)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* head, eye and beak tilt together */}
        <g style={{ ...pivot(54, 24), transform: headTilt, transition: 'transform 300ms cubic-bezier(0.2,0,0,1)' }}>
          <circle cx="60.15" cy="16.12" r="11.05" fill="var(--mb-doel-body)" />
          {pose === 'happy' ? (
            <path
              d="M60.9 14.9 Q63.2 11.6 65.5 14.9"
              fill="none"
              stroke="var(--mb-doel-light)"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          ) : (
            <g className="doel-eye" style={pivot(63.1, 13.9)}>
              <circle cx="63.09" cy="13.91" r="2.5" fill="var(--mb-doel-light)" />
              <circle cx="63.83" cy="13.91" r="1.17" fill="var(--mb-doel-eye)" />
            </g>
          )}
          {pose === 'concerned' && (
            <path d="M60.2 9.6 L65.8 8.1" stroke="var(--mb-doel-light)" strokeWidth="1.5" strokeLinecap="round" />
          )}
          <polygon points="69.72,14.65 80.76,17.6 69.72,17.6" fill="var(--mb-doel-accent)" />
          <polygon className="doel-jaw" style={pivot(69.72, 17.6)} points="69.72,17.6 79.4,17.6 69.72,20.54" fill="var(--mb-doel-accent)" />
        </g>
      </g>

      {/* sound: incoming while listening, outgoing while speaking */}
      {(pose === 'listening' || pose === 'speaking') && (
        <g
          className={pose === 'speaking' ? 'doel-waves-out' : 'doel-waves-in'}
          fill="none"
          stroke="var(--mb-brand)"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <path d="M84.5 13.2 Q87 17.6 84.5 22" />
          <path d="M88.5 10.6 Q92.2 17.6 88.5 24.6" />
          <path d="M92.5 8 Q97.4 17.6 92.5 27.2" />
        </g>
      )}
    </svg>
  )
}

/** Doel on a light disc, so the dark bird stays visible on any theme. */
export function DoelBadge({ size = 64, pose, title, animated, className }: DoelProps) {
  return (
    <span
      className={cn('grid shrink-0 place-items-center rounded-full ring-1 ring-brand/15', className)}
      style={{ width: size, height: size, background: 'color-mix(in oklab, var(--mb-brand) 12%, #ffffff)' }}
    >
      <Doel size={size * 0.74} pose={pose} title={title} animated={animated} />
    </span>
  )
}
