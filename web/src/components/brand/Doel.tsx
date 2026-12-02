import { useCallback, useContext, type CSSProperties } from 'react'
import attentive from '@/assets/doel/attentive.webp'
import concerned from '@/assets/doel/concerned.webp'
import happy from '@/assets/doel/happy.webp'
import idle from '@/assets/doel/idle.webp'
import speaking from '@/assets/doel/speaking.webp'
import wave from '@/assets/doel/wave.webp'
import { cn } from '@/lib/cn'
import { RegisterPerch, type DoelPose, type PerchKind } from './doel/perches'

export type { DoelPose } from './doel/perches'
const portraits = { idle, listening: attentive, speaking, happy, concerned, welcome: wave }

interface DoelProps {
  pose?: DoelPose
  size?: number
  title?: string
  className?: string
}

/** Small decorative marks, including those inside existing links and buttons. */
export function Doel({ pose = 'idle', size = 96, title, className }: DoelProps) {
  return (
    <img
      src={portraits[pose]}
      alt={title ?? ''}
      width={size}
      height={size}
      decoding="async"
      draggable={false}
      className={cn('doel shrink-0 object-contain', className)}
    />
  )
}

interface PerchProps extends DoelProps {
  kind?: PerchKind
  repeat?: boolean
  revision?: number
  language?: 'en' | 'bn'
}

/** Reserves space in the page for the shared, interactive 3D character. */
export function DoelPerch({
  pose = 'idle',
  size = 112,
  kind = 'page',
  repeat = false,
  revision = 0,
  language,
  className,
}: PerchProps) {
  const register = useContext(RegisterPerch)
  const ref = useCallback(
    (element: HTMLSpanElement | null) => {
      if (element) return register({ element, kind, pose, repeat, revision, language })
    },
    [register, kind, pose, repeat, revision, language],
  )

  return (
    <span
      ref={ref}
      data-doel-perch={kind}
      className={cn('doel-perch', className)}
      style={{ '--doel-size': size + 'px' } as CSSProperties}
    >
      <Doel pose={pose} size={size} className="doel-poster" />
    </span>
  )
}

export function DoelBadge({
  size = 64,
  pose,
  title,
  className,
  interactive = false,
}: DoelProps & { interactive?: boolean }) {
  return (
    <span
      className={cn('grid shrink-0 place-items-center rounded-full ring-1 ring-brand/15', className)}
      style={{ width: size, height: size, background: 'color-mix(in oklab, var(--mb-brand) 12%, #ffffff)' }}
    >
      {interactive ? (
        <DoelPerch size={size * 0.96} pose={pose} />
      ) : (
        <Doel size={size * 0.86} pose={pose} title={title} />
      )}
    </span>
  )
}
