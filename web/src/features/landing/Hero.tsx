import { Check } from 'lucide-react'
import {
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useRef, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import { DoelPerch } from '@/components/brand/Doel'
import { DoelControls } from '@/components/brand/doel/DoelControls'
import { PEOPLE } from '@/data/mock/people'
import { useTour } from '@/features/tour/store'
import { useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { COPY } from './copy'
import { BloodFloat, LabFloat, PhoneMock, TakenFloat, TimelineFloat } from './HeroMocks'
import { EASE, PillLink, SplitHeadline } from './parts'

/** One layer of the stage: drifts with the pointer by `depth` px and flies in on load. */
function Layer({
  children,
  depth,
  px,
  py,
  delay,
  className,
}: {
  children: ReactNode
  depth: number
  px: MotionValue<number>
  py: MotionValue<number>
  delay: number
  className?: string
}) {
  const reduced = useReducedMotionConfig()
  const x = useTransform(px, (v) => v * depth)
  const y = useTransform(py, (v) => v * depth)
  return (
    <motion.div className={cn('absolute', className)} style={reduced ? undefined : { x, y }}>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 40, scale: 0.94, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

function Stage() {
  const L = useLocalized()
  const reduced = useReducedMotionConfig()
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const px = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.6 })
  const py = useSpring(my, { stiffness: 60, damping: 18, mass: 0.6 })

  // The stage leans back and straightens as it scrolls up into view.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [16, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1])

  return (
    <div className="relative mx-auto mt-14 max-w-[76rem] [perspective:1600px] sm:mt-16">
      <motion.div
        ref={ref}
        role="img"
        aria-label={L(COPY.hero.stageLabel)}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return
          const rect = e.currentTarget.getBoundingClientRect()
          mx.set((e.clientX - rect.left) / rect.width - 0.5)
          my.set((e.clientY - rect.top) / rect.height - 0.5)
        }}
        onPointerLeave={() => {
          mx.set(0)
          my.set(0)
        }}
        style={reduced ? undefined : { rotateX, scale, transformOrigin: '50% 0%' }}
        className="relative h-[600px] sm:h-[640px]"
      >
        {/* glow plate behind the phone */}
        <div
          aria-hidden
          className="absolute left-1/2 top-10 h-[440px] w-[min(760px,100%)] -translate-x-1/2 rounded-[48px] opacity-80 blur-2xl"
          style={{ background: 'radial-gradient(closest-side, var(--lp-glow-1), transparent)' }}
        />
        <div aria-hidden className="contents">
          <Layer depth={-26} px={px} py={py} delay={0.55} className="left-[calc(50%-560px)] top-[40px] hidden xl:block">
            <div className="-rotate-[4deg]">
              <TimelineFloat />
            </div>
          </Layer>
          <Layer
            depth={-16}
            px={px}
            py={py}
            delay={0.75}
            className="left-0 top-[420px] origin-left scale-[0.82] sm:top-[392px] sm:scale-90 md:left-[calc(50%-350px)] lg:left-[calc(50%-500px)] lg:top-[300px] lg:scale-100"
          >
            <div className="lg:rotate-[3deg]">
              <TakenFloat />
            </div>
          </Layer>
          <Layer depth={10} px={px} py={py} delay={0.35} className="left-1/2 top-0 -translate-x-1/2">
            <PhoneMock />
          </Layer>
          <Layer
            depth={-22}
            px={px}
            py={py}
            delay={0.85}
            className="right-0 top-[92px] hidden origin-right sm:block sm:scale-90 md:right-[calc(50%-380px)] md:top-[110px] lg:right-[calc(50%-470px)] lg:scale-100"
          >
            <div className="md:rotate-[3deg]">
              <LabFloat />
            </div>
          </Layer>
          <Layer depth={-30} px={px} py={py} delay={1} className="left-[calc(50%+190px)] top-[350px] hidden lg:block">
            <div className="-rotate-[2deg]">
              <BloodFloat />
            </div>
          </Layer>
        </div>
      </motion.div>
      {/* the stage fades into the page */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--lp-bg)] to-transparent" />
    </div>
  )
}

export function Hero() {
  const L = useLocalized()
  const reduced = useReducedMotionConfig()
  const people = [PEOPLE.rima, PEOPLE.abba, PEOPLE.ayra]

  return (
    <section aria-labelledby="hero-title" className="relative isolate pt-24 sm:pt-28 lg:pt-36">
      <div aria-hidden className="lp-aurora -z-10">
        <span />
        <span />
        <span />
      </div>
      <div aria-hidden className="lp-rays -z-10" />
      <div aria-hidden className="lp-grain -z-10 [mask-image:linear-gradient(#000_60%,transparent)]" />

      <div className="doel-hero-grid mx-auto max-w-[76rem] px-4 sm:px-6">
        <div className="doel-hero-copy">
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="lp-glass mx-auto inline-flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full py-1.5 ps-1.5 pe-1.5 text-[0.88rem] font-medium"
          >
            <span aria-hidden className="flex -space-x-1.5">
              {people.map((p) => (
                <span
                  key={p.id}
                  className="mb-avatar grid size-6 place-items-center rounded-full text-[0.68rem] font-bold ring-2 ring-[var(--lp-card-solid)]"
                  style={{ '--avatar-hue': p.hue } as CSSProperties}
                >
                  {L(p.shortName).slice(0, 1)}
                </span>
              ))}
            </span>
            <span className="px-1">{L(COPY.hero.badge)}</span>
            <span className="rounded-full bg-[var(--lp-pill)] px-2.5 py-0.5 text-[0.75rem] font-semibold text-[var(--lp-on-pill)]">
              {L(COPY.hero.badgeTag)}
            </span>
          </motion.p>

          <SplitHeadline
            id="hero-title"
            delay={0.1}
            className="lp-display lp-h1 mx-auto mt-7 max-w-[21ch] [&:lang(bn)]:max-w-[22ch]"
            parts={[
              { text: L(COPY.hero.titleA), br: true },
              { text: L(COPY.hero.titleEm), em: true },
              { text: L(COPY.hero.titleB) },
            ]}
          />

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}
            className="mx-auto mt-6 max-w-[40rem] text-[1.08rem] leading-relaxed text-[var(--lp-muted)] sm:text-[1.15rem]"
          >
            {L(COPY.hero.sub)}
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.6 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            {/* The main way in starts the guided tour of Rima's core flow (plan §5.10). */}
            <PillLink to="/home?tour=1" size="lg">
              {L(COPY.hero.ctaPrimary)}
            </PillLink>
            <PillLink to="#how" size="lg" tone="ghost" arrow={false}>
              {L(COPY.hero.ctaSecondary)}
            </PillLink>
            <p className="basis-full">
              {/* Skipping the tour also ends one left running earlier in this tab (it is kept in sessionStorage). */}
              <Link
                to="/home"
                onClick={() => useTour.getState().end()}
                className="inline-flex min-h-11 items-center px-2 text-[0.95rem] font-medium text-[var(--lp-muted)] underline decoration-[var(--lp-line-strong)] underline-offset-4 transition-colors hover:text-[var(--lp-ink)] hover:decoration-current"
              >
                {L(COPY.hero.ctaOwn)}
              </Link>
            </p>
          </motion.div>

          <motion.ul
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.85 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[0.9rem] text-[var(--lp-muted)]"
          >
            {COPY.hero.trust.map((item) => (
              <li key={item.en} className="flex items-center gap-1.5">
                <Check aria-hidden className="size-4 text-brand" strokeWidth={2.6} />
                {L(item)}
              </li>
            ))}
          </motion.ul>
        </div>
        <figure className="doel-hero-figure">
          <div className="doel-welcome-stage">
            <p className="doel-welcome-line">{L({ en: 'Hi, I’m Doel!', bn: 'হ্যালো, আমি দোয়েল!' })}</p>
            <DoelPerch size={420} className="doel-hero-bird" pose="welcome" />
          </div>
          <DoelControls />
        </figure>
      </div>

      <div className="px-4 sm:px-6">
        <Stage />
      </div>
    </section>
  )
}
