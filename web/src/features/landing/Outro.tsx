import { CodeXml } from 'lucide-react'
import { animate, useInView, useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { DoelMark } from '@/components/brand/BrandMark'
import { DoelPerch } from '@/components/brand/Doel'
import type { Localized } from '@/data/types'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { formatNumber } from '@/lib/format'
import { COPY, REPO_URL } from './copy'
import { LangToggle } from '@/components/brand/HeaderBrand'
import { PillLink, Reveal, SectionHeading } from './parts'

function CountUp({ value, decimals, prefix, suffix }: { value: number; decimals: number; prefix?: Localized; suffix: Localized }) {
  const L = useLocalized()
  const lang = useLang()
  const reduced = useReducedMotionConfig()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [shown, setShown] = useState(reduced ? value : 0)
  useEffect(() => {
    if (!inView || reduced) return
    const controls = animate(0, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: setShown })
    return () => controls.stop()
  }, [inView, reduced, value])
  const text = `${prefix ? L(prefix) : ''}${formatNumber(shown, lang, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${L(suffix)}`
  const final = `${prefix ? L(prefix) : ''}${formatNumber(value, lang, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${L(suffix)}`
  return (
    <span ref={ref} className="tabular">
      <span aria-hidden>{text}</span>
      <span className="sr-only">{final}</span>
    </span>
  )
}

export function Impact() {
  const L = useLocalized()
  return (
    <section id="impact" aria-labelledby="impact-title" className="relative scroll-mt-24 px-4 py-24 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-[76rem]">
        <SectionHeading id="impact-title" eyebrow={COPY.impact.eyebrow} title={COPY.impact.title} />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-[28px] border border-[var(--lp-line)] bg-[var(--lp-line)] sm:grid-cols-2 lg:grid-cols-4">
          {COPY.impact.stats.map((s, i) => (
            <Reveal as="li" key={s.label.en} delay={i * 0.08} className="flex flex-col gap-3 bg-[var(--lp-card-solid)] p-6 sm:p-8">
              <span className="lp-display lp-stat">
                <CountUp value={s.value} decimals={s.decimals} prefix={'prefix' in s ? s.prefix : undefined} suffix={s.suffix} />
              </span>
              <span className="text-[1rem] leading-relaxed text-[var(--lp-muted)]">{L(s.label)}</span>
            </Reveal>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[0.85rem] text-[var(--lp-muted)]">{L(COPY.impact.source)}</p>
          <p className="inline-flex items-center gap-2.5 rounded-full border border-[var(--lp-line-strong)] py-1 ps-1 pe-4 text-[0.88rem] font-semibold">
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[#4c9f38] text-[0.95rem] font-bold text-white" lang="en">
              3
            </span>
            {L(COPY.impact.sdg)}
          </p>
        </div>
      </div>
    </section>
  )
}

export function FinalCta() {
  const L = useLocalized()
  return (
    <section aria-labelledby="cta-title" className="px-4 pb-8 sm:px-6">
      <Reveal className="relative mx-auto max-w-[76rem] overflow-hidden rounded-[40px] bg-[#0b1717] px-6 py-16 text-center text-white sm:px-12 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="absolute -left-24 -top-24 size-[28rem] rounded-full bg-[#0f766e] opacity-60 blur-[90px]" />
          <span className="absolute -bottom-32 -right-16 size-[26rem] rounded-full bg-[#b45309] opacity-45 blur-[90px]" />
          <span className="lp-grain opacity-30 mix-blend-screen" />
          <span
            className="absolute inset-0 opacity-[0.15]"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)', backgroundSize: '26px 26px', maskImage: 'radial-gradient(60% 60% at 50% 40%, #000, transparent)' }}
          />
        </div>
        <div className="relative">
          <span className="mx-auto grid size-24 place-items-center rounded-full bg-white/95 shadow-[0_20px_50px_-20px_rgb(94_234_212/0.6)]">
            <DoelPerch pose="happy" size={92} />
          </span>
          <h2 id="cta-title" className="lp-display lp-h2 mx-auto mt-8 max-w-[18ch] [&:lang(bn)]:max-w-[20ch]">
            {L(COPY.cta.title)} <em className="lp-italic lp-italic-light">{L(COPY.cta.titleEm)}</em>
          </h2>
          <p className="mx-auto mt-5 max-w-[34rem] text-[1.08rem] leading-relaxed text-white/75">{L(COPY.cta.body)}</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <PillLink to="/home?tour=1" tone="light" size="lg">
              {L(COPY.cta.primary)}
            </PillLink>
            <Link
              to="/design"
              className="inline-flex min-h-14 items-center rounded-full border border-white/25 px-6 text-[1.05rem] font-semibold text-white transition-colors hover:bg-white/10"
            >
              {L(COPY.cta.secondary)}
            </Link>
          </div>
          <p className="mt-8 text-[0.85rem] text-white/60">{L(COPY.cta.note)}</p>
        </div>
      </Reveal>
    </section>
  )
}

export function Footer() {
  const L = useLocalized()
  const lang = useLang()
  const links = [
    { to: '/home', label: COPY.footer.links.home },
    { to: '/timeline', label: COPY.footer.links.timeline },
    { to: '/design', label: COPY.footer.links.design },
  ]
  return (
    <footer className="px-4 pt-12 pb-10 sm:px-6">
      <div className="mx-auto grid max-w-[76rem] gap-10 border-t border-[var(--lp-line)] pt-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <DoelMark size={34} className="rounded-[10px]" />
            <span className="text-[1.08rem] font-semibold" lang="en">
              MediBridge
            </span>
          </div>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-[var(--lp-muted)]">{L(COPY.footer.tagline)}</p>
          <LangToggle className="mt-5" />
        </div>
        <nav aria-label={L(COPY.footer.product)}>
          <p className="lp-eyebrow">{L(COPY.footer.product)}</p>
          <ul className="mt-4 space-y-1">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="inline-flex min-h-10 items-center text-[0.95rem] hover:underline">
                  {L(l.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="lp-eyebrow">{L(COPY.footer.project)}</p>
          <ul className="mt-4 space-y-1 text-[0.95rem]">
            <li>
              <a href={REPO_URL} className="inline-flex min-h-10 items-center gap-2 hover:underline" target="_blank" rel="noreferrer">
                <CodeXml aria-hidden className="size-4" />
                {L(COPY.footer.links.code)}
              </a>
            </li>
            <li className="py-2 text-[var(--lp-muted)]">{L(COPY.footer.event)}</li>
            <li className="py-2 text-[var(--lp-muted)]">{L(COPY.footer.licence)}</li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-[76rem] text-[0.82rem] text-[var(--lp-faint)]">
        © {formatNumber(2026, lang, { useGrouping: false })} MediBridge
      </p>
    </footer>
  )
}
