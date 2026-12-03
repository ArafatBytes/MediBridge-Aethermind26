import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Dialog } from 'radix-ui'
import { useEffect, useState } from 'react'
import { DoelPerch } from '@/components/brand/Doel'
import { LangToggle, Wordmark } from '@/components/brand/HeaderBrand'
import { useDemoAccess } from '@/features/account/access'
import { ACCOUNT } from '@/features/account/copy'
import { SignOutButton } from '@/features/account/SignOutButton'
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

export function LandingNav() {
  const L = useLocalized()
  const lang = useLang()
  const active = useActiveSection()
  const signedIn = useDemoAccess((s) => s.signedIn)
  const largeText = useSettings((s) => s.textScale > 1)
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
        {/* On phones the login button needs the room, so the mark stands alone instead of a cut-off name. */}
        <Wordmark className={signedIn ? undefined : 'shrink-0 max-[480px]:[&>span]:hidden'} />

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
          {signedIn ? (
            <>
              <SignOutButton className="hidden lg:inline-flex max-xl:[&>span]:sr-only" />
              <PillLink to="/home?tour=1" size="sm" className="max-sm:hidden">
                {L(COPY.nav.demo)}
              </PillLink>
            </>
          ) : (
            // With large text a phone has no room for it here; it is then the last item in the menu.
            <PillLink
              to="/login"
              size="sm"
              className={cn('max-sm:pe-4 max-sm:[&>span:last-child]:hidden', largeText && 'max-sm:hidden')}
            >
              {L(ACCOUNT.entry)}
            </PillLink>
          )}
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
                      className="lp fixed inset-x-3 top-3 z-50 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-[1.75rem] p-5 shadow-[var(--lp-shadow-lg)]"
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
                      {signedIn ? (
                        <SignOutButton className="mt-2 w-full" />
                      ) : (
                        <PillLink to="/login" size="lg" tone="ghost" className="mt-2 w-full justify-between">
                          {L(ACCOUNT.entry)}
                        </PillLink>
                      )}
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
