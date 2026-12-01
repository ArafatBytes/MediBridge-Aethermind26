import { Accessibility, Droplet, FlaskConical, House, Palette, Plus, Users, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation } from 'react-router'
import { TimelineIcon } from '@/components/glyphs/TimelineIcon'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Toaster } from '@/components/ui/Toaster'
import { usePerson, useViewerId } from '@/data/hooks'
import { QuickPanel } from '@/features/accessibility/QuickPanel'
import { AccessibilityExtras } from '@/features/accessibility/ShellExtras'
import { LangToggle, Wordmark } from '@/features/landing/LandingNav'
import { TourOverlay } from '@/features/tour/TourOverlay'
import { cn } from '@/lib/cn'
import { useSettings } from '@/state/settings'

type NavId = 'home' | 'timeline' | 'add' | 'family' | 'blood'

const NAV: { id: NavId; to: string; icon: ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: 'home', to: '/home', icon: House },
  { id: 'timeline', to: '/timeline', icon: TimelineIcon },
  { id: 'add', to: '/add', icon: Plus },
  { id: 'family', to: '/family', icon: Users },
  { id: 'blood', to: '/blood/request', icon: Droplet },
]

const SPRING = { type: 'spring', stiffness: 420, damping: 34 } as const

function SkipLink() {
  const { t } = useTranslation()
  return (
    <a
      href="#main"
      className="sr-only z-[70] rounded-full bg-[var(--lp-pill)] px-5 py-3 font-semibold text-[var(--lp-on-pill)] focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
    >
      {t('shell.skip')}
    </a>
  )
}

/** "Prototype · sample data": a quiet chip on desktop, a slim line on phones. */
function PrototypeNote({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <p
      role="note"
      data-secondary
      className={cn('flex items-center justify-center gap-1.5 text-[0.8rem] font-semibold leading-snug text-accent-strong', className)}
    >
      <FlaskConical className="size-[1.1em] shrink-0" aria-hidden />
      <span>
        {t('app.prototype')}
        <span className="hidden font-normal xl:inline"> · {t('app.prototypeDetail')}</span>
      </span>
    </p>
  )
}

function TopBar({ onOpenAccessibility }: { onOpenAccessibility: () => void }) {
  const { t } = useTranslation()
  const { data: viewer } = usePerson(useViewerId())
  return (
    <header data-secondary className="sticky top-0 z-30 px-3 pt-2 sm:px-6 sm:pt-3">
      <PrototypeNote className="pb-2 lg:hidden" />
      <div className="lp-glass mx-auto flex min-h-14 max-w-5xl items-center gap-2 rounded-full py-1.5 ps-3 pe-1.5">
        <Wordmark to="/home" className="me-auto lg:hidden" />
        <PrototypeNote className="me-auto hidden rounded-full bg-accent-soft px-3 py-1.5 lg:flex" />
        <AccessibilityExtras />
        <LangToggle className="shrink-0" />
        <Button variant="secondary" size="sm" onClick={onOpenAccessibility} aria-haspopup="dialog" className="shrink-0">
          <Accessibility aria-hidden />
          <span className="max-sm:sr-only">{t('shell.accessibility')}</span>
        </Button>
        {viewer && (
          <span className="inline-flex shrink-0" title={t('shell.signedInAs')}>
            <PersonAvatar person={viewer} size={40} />
            <span className="sr-only">{t('shell.signedInAs')}</span>
          </span>
        )}
      </div>
    </header>
  )
}

/** Phones: a floating glass dock with a sliding highlight and a raised Add button. */
function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label={t('shell.navLabel')}
      data-secondary
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="lp-glass mx-auto grid max-w-md grid-cols-5 items-end rounded-[28px] p-1.5">
        {NAV.map(({ id, to, icon: Icon }) =>
          id === 'add' ? (
            <li key={id} className="flex justify-center">
              <NavLink to={to} className="group -mt-7 flex flex-col items-center gap-1 pb-1.5">
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'grid size-14 place-items-center rounded-full bg-brand text-on-brand shadow-3 ring-4 ring-[var(--lp-bg)] transition-transform group-active:scale-95',
                        isActive && 'bg-brand-hover',
                      )}
                    >
                      <Icon className="size-7" />
                    </span>
                    <span className="mb-nav-label font-semibold text-ink">{t(`shell.nav.${id}`)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ) : (
            <li key={id}>
              <NavLink to={to} className="group relative flex flex-col items-center gap-1 rounded-[22px] px-1 pb-1.5 pt-2">
                {({ isActive }) => (
                  <>
                    {isActive ? <motion.span layoutId="mb-dock-pill" transition={SPRING} className="absolute inset-0 rounded-[22px] bg-[var(--lp-pill)]" /> : null}
                    <Icon
                      className={cn('relative size-6 transition-colors', isActive ? 'text-[var(--lp-on-pill)]' : 'text-muted group-hover:text-ink')}
                      strokeWidth={isActive ? 2.3 : 2}
                    />
                    <span className={cn('mb-nav-label relative', isActive ? 'font-semibold text-[var(--lp-on-pill)]' : 'text-muted')}>
                      {t(`shell.nav.${id}`)}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ),
        )}
      </ul>
    </nav>
  )
}

/** Desktop: a glass rail with the brand, a prominent Add button and a sliding highlight. */
function SideRail() {
  const { t } = useTranslation()
  return (
    <aside data-secondary className="sticky top-0 hidden h-dvh p-3 lg:block">
      <div className="lp-glass flex h-full flex-col gap-7 rounded-[28px] p-4">
        <Wordmark to="/home" className="px-1 pt-1" />
        <Button asChild size="lg" className="w-full justify-between ps-5 pe-2">
          <NavLink to="/add">
            {t('shell.addRecord')}
            <span aria-hidden className="grid size-10 place-items-center rounded-full bg-[var(--lp-on-pill)] text-[var(--lp-pill)]">
              <Plus className="size-5" />
            </span>
          </NavLink>
        </Button>
        <nav aria-label={t('shell.navLabel')}>
          <ul className="space-y-1">
            {NAV.filter((n) => n.id !== 'add').map(({ id, to, icon: Icon }) => (
              <li key={id}>
                <NavLink to={to} className="group relative flex min-h-12 items-center gap-3 rounded-full px-4 py-2 font-semibold">
                  {({ isActive }) => (
                    <>
                      {isActive ? (
                        <motion.span
                          layoutId="mb-rail-pill"
                          transition={SPRING}
                          className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_3px_rgb(13_28_28/0.12)] ring-1 ring-[var(--lp-line)]"
                        />
                      ) : null}
                      <Icon className={cn('relative size-[1.35rem] shrink-0', isActive ? 'text-brand' : 'text-muted group-hover:text-ink')} />
                      <span className={cn('relative', isActive ? 'text-ink' : 'text-muted group-hover:text-ink')}>{t(`shell.nav.${id}`)}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto border-t border-[var(--lp-line)] pt-3 text-sm">
          <NavLink to="/design" className="flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-muted hover:bg-[var(--lp-line)] hover:text-ink">
            <Palette className="size-[1.1em]" aria-hidden />
            {t('shell.designSystem')}
          </NavLink>
        </div>
      </div>
    </aside>
  )
}

function ExitFocusButton() {
  const { t } = useTranslation()
  const focusMode = useSettings((s) => s.focusMode)
  const update = useSettings((s) => s.update)
  if (!focusMode) return null
  return (
    <div className="fixed right-4 top-4 z-50">
      <Button className="shadow-2" onClick={() => update({ focusMode: false })}>
        <X aria-hidden />
        {t('shell.exitFocus')}
      </Button>
    </div>
  )
}

/** The frame around every in-app screen. */
export function AppShell() {
  const [panelOpen, setPanelOpen] = useState(false)
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // After navigation, move focus to the new content for screen-reader and keyboard users.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="lp relative isolate min-h-dvh lg:grid lg:grid-cols-[288px_minmax(0,1fr)]">
      <div aria-hidden className="lp-backdrop">
        <div className="lp-aurora">
          <span />
          <span />
          <span />
        </div>
      </div>
      <SkipLink />
      <SideRail />
      <div className="flex min-h-dvh min-w-0 flex-col">
        <TopBar onOpenAccessibility={() => setPanelOpen(true)} />
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl flex-1 px-4 pb-36 pt-8 outline-none sm:px-6 lg:pb-14 lg:pt-10"
        >
          <Outlet />
        </main>
      </div>
      <BottomNav />
      <ExitFocusButton />
      <QuickPanel open={panelOpen} onOpenChange={setPanelOpen} />
      <TourOverlay />
      <Toaster />
    </div>
  )
}
