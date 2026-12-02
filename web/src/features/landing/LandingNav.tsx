import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Dialog } from 'radix-ui'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { DoelPerch } from '@/components/brand/Doel'
import { DoelMark } from '@/components/brand/BrandMark'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { localizeDigits } from '@/lib/format'
import { useSettings } from '@/state/settings'
import { COPY } from './copy'
import { EASE, PillLink } from './parts'

export const SECTIONS = ['bridges', 'how', 'access', 'impact'] as const
type SectionId = (typeof SECTIONS)[number]

/** Which section is under the middle of the screen. */
function useActiveSection() {
  const [active, setActive] = useState<SectionId | null>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const id of SECTIONS) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    const onTop = () => window.scrollY < 200 && setActive(null)
    window.addEventListener('scroll', onTop, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onTop)
    }
  }, [])
  return active
}

export function Wordmark({ to = '/', className }: { to?: string; className?: string }) {
  const lang = useLang()
  return (
    <Link to={to} className={cn('flex min-w-0 items-center gap-2.5 rounded-full', className)} aria-label="MediBridge, মেডিব্রিজ">
      <DoelMark size={34} className="shrink-0 rounded-[10px]" />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate text-[1.08rem] font-semibold tracking-[-0.01em]" lang="en">
          MediBridge
        </span>
        {lang === 'bn' ? (
          <span className="mt-1 truncate text-[0.72rem] font-medium text-[var(--lp-muted)]" lang="bn">
            মেডিব্রিজ
          </span>
        ) : null}
      </span>
    </Link>
  )
}

export function LangToggle({ className }: { className?: string }) {
  const L = useLocalized()
  const lang = useLang()
  const update = useSettings((s) => s.update)
  return (
    <button
      type="button"
      onClick={() => update({ language: lang === 'bn' ? 'en' : 'bn' })}
      className={cn(
        'grid min-h-10 min-w-10 place-items-center rounded-full border border-[var(--lp-line-strong)] px-3 text-[0.9rem] font-semibold transition-colors hover:bg-[var(--lp-card-solid)]',
        className,
      )}
    >
      <span className="sr-only">{L(COPY.nav.switchLang)}</span>
      <span aria-hidden lang={lang === 'bn' ? 'en' : 'bn'}>
        {L(COPY.nav.otherLang)}
      </span>
    </button>
  )
}

export function LandingNav() {
  const L = useLocalized()
  const lang = useLang()
  const active = useActiveSection()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24))

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          'mx-auto flex max-w-[76rem] items-center justify-between gap-3 rounded-full py-2 ps-3 pe-2 transition-all duration-500 ease-out-soft sm:ps-4',
          scrolled ? 'lp-glass' : 'border border-transparent',
        )}
      >
        <Wordmark />

        <nav aria-label={L(COPY.nav.label)} className="hidden lg:block">
          <ul className="flex items-center gap-1 rounded-full border border-[var(--lp-line)] bg-[var(--lp-card)] p-1 backdrop-blur-md">
            {SECTIONS.map((id) => (
              <li key={id} className="relative">
                {active === id ? (
                  <motion.span
                    layoutId="lp-nav-pill"
                    className="absolute inset-0 rounded-full bg-[var(--lp-card-solid)] shadow-[0_1px_3px_rgb(13_28_28/0.12)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                ) : null}
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'true' : undefined}
                  className={cn(
                    'relative block rounded-full px-4 py-2 text-[0.92rem] font-medium transition-colors',
                    active === id ? 'text-[var(--lp-ink)]' : 'text-[var(--lp-muted)] hover:text-[var(--lp-ink)]',
                  )}
                >
                  {L(COPY.nav[id])}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <LangToggle />
          <PillLink to="/home?tour=1" size="sm" className="max-sm:hidden">
            {L(COPY.nav.demo)}
          </PillLink>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                className="grid size-10 place-items-center rounded-full bg-[var(--lp-pill)] text-[var(--lp-on-pill)] lg:hidden"
              >
                <Menu aria-hidden className="size-5" />
                <span className="sr-only">{L(COPY.nav.menu)}</span>
              </button>
            </Dialog.Trigger>
            <AnimatePresence>
              {open ? (
                <Dialog.Portal forceMount>
                  <Dialog.Overlay asChild forceMount>
                    <motion.div
                      className="fixed inset-0 z-50 bg-[rgb(13_28_28/0.35)] backdrop-blur-sm"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    />
                  </Dialog.Overlay>
                  <Dialog.Content asChild forceMount aria-describedby={undefined}>
                    <motion.div
                      className="lp fixed inset-x-3 top-3 z-50 rounded-[1.75rem] p-5 shadow-[var(--lp-shadow-lg)]"
                      initial={{ opacity: 0, y: -16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <div className="flex items-center justify-between">
                        <Dialog.Title asChild>
                          <p className="lp-eyebrow">{L(COPY.nav.menu)}</p>
                        </Dialog.Title>
                        <DoelPerch kind="dialog" pose="welcome" size={52} />
                        <Dialog.Close className="grid size-10 place-items-center rounded-full border border-[var(--lp-line-strong)]">
                          <X aria-hidden className="size-5" />
                          <span className="sr-only">{L(COPY.nav.close)}</span>
                        </Dialog.Close>
                      </div>
                      <nav aria-label={L(COPY.nav.label)} className="mt-4">
                        <ul className="divide-y divide-[var(--lp-line)]">
                          {SECTIONS.map((id, i) => (
                            <motion.li
                              key={id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.05 + i * 0.05, ease: EASE }}
                            >
                              <a
                                href={`#${id}`}
                                onClick={() => setOpen(false)}
                                className="lp-display flex items-center justify-between py-3.5 text-[1.7rem]"
                              >
                                {L(COPY.nav[id])}
                                <span aria-hidden className="font-sans text-base text-[var(--lp-faint)]">
                                  {localizeDigits(`0${i + 1}`, lang)}
                                </span>
                              </a>
                            </motion.li>
                          ))}
                        </ul>
                      </nav>
                      <PillLink to="/home?tour=1" size="lg" className="mt-5 w-full justify-between">
                        {L(COPY.nav.demo)}
                      </PillLink>
                    </motion.div>
                  </Dialog.Content>
                </Dialog.Portal>
              ) : null}
            </AnimatePresence>
          </Dialog.Root>
        </div>
      </div>
    </header>
  )
}
