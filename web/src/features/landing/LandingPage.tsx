import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { useLocalized } from '@/i18n/useLocalized'
import { AccessShowcase } from './AccessShowcase'
import { Bridges } from './Bridges'
import { COPY } from './copy'
import { Hero } from './Hero'
import { HowItWorks } from './HowItWorks'
import { LandingNav } from './LandingNav'
import { Marquee } from './Marquee'
import { FinalCta, Footer, Impact } from './Outro'

/** The Doel homepage: the first thing every visitor sees, logged in or not. */
export function LandingPage() {
  const L = useLocalized()
  const main = useRef<HTMLElement>(null)
  // Move focus after an in-app navigation only, so a first visit still starts at the skip link and the navigation.
  const firstLoad = useLocation().key === 'default'
  useEffect(() => {
    if (!firstLoad && !window.location.hash) main.current?.focus({ preventScroll: true })
  }, [firstLoad])
  return (
    <div className="lp relative min-h-dvh">
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-[var(--lp-pill)] px-5 py-3 font-semibold text-[var(--lp-on-pill)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {L(COPY.skip)}
      </a>
      <LandingNav />
      <main ref={main} id="main" tabIndex={-1} className="relative outline-none">
        <Hero />
        <Marquee />
        <Bridges />
        <HowItWorks />
        <AccessShowcase />
        <Impact />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}
