import { motion, useReducedMotionConfig } from 'motion/react'
import type { RankedDonor } from '@/data/blood'
import { useBloodText } from './parts'

const SIZE = 320
const C = SIZE / 2
/** Radius of the outermost (5 km) ring, in picture units. */
const R = 138
const RINGS = [1, 2, 5]
/** A square-root scale gives the 1 and 2 km rings room while 5 km still fits. */
const ringRadius = (km: number) => R * Math.sqrt(Math.min(km, 5) / 5)
/** One turn of the sweep, in seconds; `blood.css` (loaded by parts.tsx) runs two turns. */
const TURN = 1

/**
 * A stable direction for each donor. The prototype has no coordinates, so the
 * golden angle spreads the donors evenly; the offset keeps them clear of the
 * ring labels, which run straight down from the hospital.
 */
const angleOf = (index: number) => (index * 137.5 + 85) % 360

/**
 * The matching moment (BB-04): the hospital in the centre, rings at 1, 2 and
 * 5 km and each compatible donor at their distance. A stylised picture, not a
 * map: no tiles and no network. It is hidden from screen readers; the donor
 * list beside it says the same thing in words.
 */
export function MatchMap({ ranked, order, sweeping }: { ranked: RankedDonor[]; order: string[]; sweeping: boolean }) {
  const { km, num } = useBloodText()
  const reduced = useReducedMotionConfig()

  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[15rem] sm:max-w-[20rem]">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="block size-full">
        <circle cx={C} cy={C} r={R} fill="var(--mb-surface-2)" />
        <path d={`M${C - R} ${C}H${C + R}M${C} ${C - R}V${C + R}`} stroke="var(--lp-line)" strokeWidth="1" />
        {RINGS.map((d) => (
          <circle
            key={d}
            cx={C}
            cy={C}
            r={ringRadius(d)}
            fill="none"
            stroke="var(--lp-line-strong)"
            strokeWidth="1.5"
            strokeDasharray={d === 5 ? undefined : '4 5'}
          />
        ))}
        {RINGS.map((d) => (
          <text
            key={d}
            x={C}
            y={C + ringRadius(d)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="10.5"
            fontWeight="600"
            fill="var(--mb-muted)"
            stroke="var(--mb-surface-2)"
            strokeWidth="5"
            paintOrder="stroke"
          >
            {km(d)}
          </text>
        ))}

        {/* the hospital */}
        <rect x={C - 19} y={C - 19} width="38" height="38" rx="12" fill="var(--lp-pill)" />
        <path d={`M${C - 8} ${C}H${C + 8}M${C} ${C - 8}V${C + 8}`} stroke="var(--lp-on-pill)" strokeWidth="4" strokeLinecap="round" />

        {/* `ranked` lists the donors who can give now first, so their place in it is their number in the list. */}
        {ranked.map(({ donor, eligible }, i) => {
          const angle = angleOf(Math.max(0, order.indexOf(donor.id)))
          const rad = (angle * Math.PI) / 180
          const r = ringRadius(donor.distanceKm)
          return (
            <g key={donor.id} transform={`translate(${C + r * Math.sin(rad)} ${C - r * Math.cos(rad)})`}>
              {/* Each dot appears as the sweep passes over it. */}
              <motion.g
                initial={reduced ? false : { opacity: 0, scale: 0.2 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 20, delay: sweeping ? (angle / 360) * TURN : 0 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              >
                {eligible ? (
                  <>
                    <circle r="14" fill="var(--mb-brand)" stroke="var(--mb-surface)" strokeWidth="3" />
                    <text textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill="var(--mb-on-brand)">
                      {num(i + 1)}
                    </text>
                  </>
                ) : (
                  <>
                    <circle r="11" fill="var(--mb-surface)" stroke="var(--mb-muted)" strokeWidth="2" strokeDasharray="3.5 3" />
                    <path d="M0 -5V0H4" fill="none" stroke="var(--mb-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}
              </motion.g>
            </g>
          )
        })}
      </svg>
      {sweeping && !reduced && <div className="bb-sweep pointer-events-none absolute inset-[6.875%] rounded-full" />}
    </div>
  )
}
