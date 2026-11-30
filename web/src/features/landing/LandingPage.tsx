import { useLocalized } from '@/i18n/useLocalized'
import { AccessShowcase } from './AccessShowcase'
import { Bridges } from './Bridges'
import { COPY } from './copy'
import { Hero } from './Hero'
import { HowItWorks } from './HowItWorks'
import { LandingNav } from './LandingNav'
import { Marquee } from './Marquee'
import { FinalCta, Footer, Impact } from './Outro'
import './landing.css'

/** The public landing page (Phase 1, step 2). */
export function LandingPage() {
  const L = useLocalized()
  return (
    <div className="lp relative min-h-dvh">
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-[var(--lp-pill)] px-5 py-3 font-semibold text-[var(--lp-on-pill)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {L(COPY.skip)}
      </a>
      <LandingNav />
      <main id="main" tabIndex={-1} className="relative outline-none">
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
