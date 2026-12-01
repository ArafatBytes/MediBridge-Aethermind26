import attentive from '@/assets/doel/attentive.webp'
import concerned from '@/assets/doel/concerned.webp'
import happy from '@/assets/doel/happy.webp'
import idle from '@/assets/doel/idle.webp'
import wave from '@/assets/doel/wave.webp'
import { cn } from '@/lib/cn'

const portraits = { idle, listening: attentive, speaking: wave, happy, concerned, welcome: wave }
export type DoelPose = keyof typeof portraits

interface DoelProps {
  pose?: DoelPose
  size?: number
  title?: string
  animated?: boolean
  className?: string
}

export function Doel({ pose = 'idle', size = 96, title, animated = true, className }: DoelProps) {
  return (
    <img
      src={portraits[pose]}
      alt={title ?? ''}
      width={size}
      height={size}
      decoding="async"
      draggable={false}
      className={cn('doel shrink-0 object-contain', className)}
      data-pose={animated ? pose : undefined}
    />
  )
}

/** Doel on a light disc, so the dark bird stays visible on any theme. */
export function DoelBadge({ size = 64, pose, title, animated, className }: DoelProps) {
  return (
    <span
      className={cn('grid shrink-0 place-items-center rounded-full ring-1 ring-brand/15', className)}
      style={{ width: size, height: size, background: 'color-mix(in oklab, var(--mb-brand) 12%, #ffffff)' }}
    >
      <Doel size={size * 0.86} pose={pose} title={title} animated={animated} />
    </span>
  )
}
