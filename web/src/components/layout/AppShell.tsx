import '@/i18n/features'
import { Accessibility, Droplet, FlaskConical, House, MailPlus, Palette, Plus, Users, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router'
import { DoelPerch } from '@/components/brand/Doel'
import { TimelineIcon } from '@/components/glyphs/TimelineIcon'
import { Button } from '@/components/ui/Button'
import { Toaster } from '@/components/ui/Toaster'
import { useViewerId } from '@/data/hooks'
import type { ViewerId } from '@/data/session'
import { QuickPanel } from '@/features/accessibility/QuickPanel'
import { useDemoAccess } from '@/features/account/access'
import { AccessibilityExtras } from '@/features/accessibility/ShellExtras'
import { LangToggle, Wordmark } from '@/components/brand/HeaderBrand'
import { PERSONA_HOME, syncPresets } from '@/features/persona/personas'
import { PersonaSwitcher, ViewingAsStrip } from '@/features/persona/PersonaSwitcher'
import { TourOverlay } from '@/features/tour/TourOverlay'
import { cn } from '@/lib/cn'
import { useSettings } from '@/state/settings'

interface NavItem {
  id: string
  to: string
  icon: ComponentType<{ className?: string; strokeWidth?: number }>
  label: `shell.nav.${'home' | 'timeline' | 'add' | 'family' | 'blood' | 'invite'}` | `persona.nav.${'pack' | 'bloodHome' | 'request'}`
}

const HOME: NavItem = { id: 'home', to: '/home', icon: House, label: 'shell.nav.home' }
const TIMELINE: NavItem = { id: 'timeline', to: '/timeline', icon: TimelineIcon, label: 'shell.nav.timeline' }
const INVITE: NavItem = { id: 'invite', to: '/invite', icon: MailPlus, label: 'shell.nav.invite' }

// Each persona only sees what exists for them (plan §5.10). "Home" is where their own app starts.
const NAV: Record<ViewerId, NavItem[]> = {
  rima: [
    HOME,
    TIMELINE,
    { id: 'add', to: '/add', icon: Plus, label: 'shell.nav.add' },
    { id: 'family', to: '/family', icon: Users, label: 'shell.nav.family' },
    { id: 'blood', to: '/blood/request', icon: Droplet, label: 'shell.nav.blood' },
    INVITE,
  ],
  abba: [HOME, TIMELINE, INVITE],
  shahed: [{ id: 'home', to: PERSONA_HOME.shahed, icon: House, label: 'persona.nav.pack' }, TIMELINE, INVITE],
  nabila: [
    { id: 'home', to: PERSONA_HOME.nabila, icon: House, label: 'persona.nav.bloodHome' },
    TIMELINE,
    { id: 'request', to: '/blood/request', icon: Droplet, label: 'persona.nav.request' },
    INVITE,
  ],
}

/**
 * The navigation for whoever is signed in. In Simple Mode the tab bar steps
 * aside for one large Home button, and Home itself is four big tiles (AX-05,
 * plan §5.4). A persona whose home has no tiles (Shahed, Nabila) keeps the
 * usual navigation there, so nobody gets stuck.
 */
function useShellNav() {
  const viewerId = useViewerId()
  const simpleMode = useSettings((s) => s.simpleMode)
  const { pathname } = useLocation()
  const home = PERSONA_HOME[viewerId]
  const atHome = pathname === home
  return { items: NAV[viewerId], home, atHome, homeOnly: simpleMode && (home === '/home' || !atHome) }
}

type ShellNav = ReturnType<typeof useShellNav>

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

function TopBar({ home, onOpenAccessibility }: { home: string; onOpenAccessibility: () => void }) {
  const { t } = useTranslation()
  return (
    <header data-secondary className="sticky top-0 z-30 px-3 pt-2 sm:px-6 sm:pt-3">
      <PrototypeNote className="pb-2 lg:hidden" />
      <div className="lp-glass mx-auto flex min-h-14 max-w-5xl items-center gap-2 rounded-full py-1.5 ps-3 pe-1.5">
        <div className="me-auto flex min-w-0 items-center gap-1.5 lg:hidden">
          <DoelPerch kind="navigation" size={48} />
          <Wordmark to={home} className="min-h-11 min-w-6 [&>svg]:hidden" />
        </div>
        <PrototypeNote className="me-auto hidden rounded-full bg-accent-soft px-3 py-1.5 lg:flex" />
        <AccessibilityExtras />
        <LangToggle className="shrink-0" />
        <Button variant="secondary" size="sm" onClick={onOpenAccessibility} aria-haspopup="dialog" className="shrink-0">
          <Accessibility aria-hidden />
          <span className="max-sm:sr-only">{t('shell.accessibility')}</span>
        </Button>
        <PersonaSwitcher />
      </div>
    </header>
  )
}

/** Simple Mode's one way around: a large, obvious Home button (AX-05). */
function HomeButton({ nav, className }: { nav: ShellNav; className?: string }) {
  const { t } = useTranslation()
  return (
    <Button asChild size="lg" variant={nav.atHome ? 'secondary' : 'primary'} className={className}>
      <NavLink to={nav.home} end>
        <House aria-hidden />
        {t('shell.nav.home')}
      </NavLink>
    </Button>
  )
}

/**
 * Phones: a floating glass dock with a sliding highlight and, when Add is on the list, a raised Add button.
 * Invite is left out so Add stays in the middle and the dock fits a small phone; on phones it lives in
 * the persona menu, and Doel asks for invitations on Home and Blood Bridge.
 */
function BottomNav({ nav }: { nav: ShellNav }) {
  const { t } = useTranslation()
  // On the Simple Mode home the four tiles are the navigation.
  if (nav.homeOnly && nav.atHome) return null
  const items = nav.items.filter((n) => n.id !== 'invite')
  return (
    <nav
      aria-label={t('shell.navLabel')}
      data-secondary
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      {nav.homeOnly ? (
        <HomeButton nav={nav} className="mx-auto flex max-w-md shadow-3 ring-4 ring-[var(--lp-bg)]" />
      ) : (
        <ul
          className="lp-glass mx-auto grid items-end rounded-[28px] p-1.5"
          // Two or three tabs make a shorter dock, so it still looks meant.
          style={{
            gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
            maxWidth: `min(28rem, ${items.length * 7}rem)`,
          }}
        >
          {items.map(({ id, to, icon: Icon, label }) =>
            id === 'add' ? (
              <li key={id} className="flex justify-center">
                <NavLink to={to} className="group -mt-7 flex flex-col items-center gap-1 pb-1.5">
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          'grid size-11 place-items-center rounded-full bg-brand text-on-brand shadow-3 ring-4 ring-[var(--lp-bg)] transition-transform group-active:scale-95 min-[400px]:size-14',
                          isActive && 'bg-brand-hover',
                        )}
                      >
                        <Icon className="size-7" />
                      </span>
                      <span className="mb-nav-label font-semibold text-ink">{t(label)}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ) : (
              <li key={id}>
                <NavLink to={to} end className="group relative flex flex-col items-center gap-1 rounded-[22px] px-1 pb-1.5 pt-2">
                  {({ isActive }) => (
                    <>
                      {isActive ? <motion.span layoutId="mb-dock-pill" transition={SPRING} className="absolute inset-0 rounded-[22px] bg-[var(--lp-pill)]" /> : null}
                      <Icon
                        className={cn('relative size-6 transition-colors', isActive ? 'text-[var(--lp-on-pill)]' : 'text-muted group-hover:text-ink')}
                        strokeWidth={isActive ? 2.3 : 2}
                      />
                      <span className={cn('mb-nav-label relative', isActive ? 'font-semibold text-[var(--lp-on-pill)]' : 'text-muted')}>
                        {t(label)}
                      </span>
                    </>
                  )}
                </NavLink>
              </li>
            ),
          )}
        </ul>
      )}
    </nav>
  )
}

/** Desktop: a glass rail with the brand, a prominent Add button (when Add is on the list) and a sliding highlight. */
function SideRail({ nav }: { nav: ShellNav }) {
  const { t } = useTranslation()
  return (
    <aside data-secondary className="sticky top-0 hidden h-dvh p-3 lg:block">
      <div className="lp-glass flex h-full flex-col gap-5 overflow-y-auto rounded-[28px] p-4">
        <Wordmark to={nav.home} className="px-1 pt-1" />
        {!nav.homeOnly && nav.items.some((n) => n.id === 'add') && (
          <Button asChild size="lg" className="w-full justify-between ps-5 pe-2">
            <NavLink to="/add">
              {t('shell.addRecord')}
              <span aria-hidden className="grid size-10 place-items-center rounded-full bg-[var(--lp-on-pill)] text-[var(--lp-pill)]">
                <Plus className="size-5" />
              </span>
            </NavLink>
          </Button>
        )}
        <nav aria-label={t('shell.navLabel')}>
          {nav.homeOnly ? (
            <HomeButton nav={nav} className="w-full justify-start" />
          ) : (
            <ul className="space-y-1">
              {nav.items
                .filter((n) => n.id !== 'add')
                .map(({ id, to, icon: Icon, label }) => (
                  <li key={id}>
                    <NavLink to={to} end className="group relative flex min-h-12 items-center gap-3 rounded-full px-4 py-2 font-semibold">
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
                          <span className={cn('relative', isActive ? 'text-ink' : 'text-muted group-hover:text-ink')}>{t(label)}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
            </ul>
          )}
        </nav>
        <DoelPerch kind="navigation" size={148} className="doel-rail" />
        <div className="border-t border-[var(--lp-line)] pt-3 text-sm">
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
  const signedIn = useDemoAccess((s) => s.signedIn)
  const { pathname, search, hash } = useLocation()
  if (!signedIn) return <Navigate to="/login" replace state={{ returnTo: pathname + search + hash }} />
  return <FamilyWorkspace />
}

function FamilyWorkspace() {
  const [panelOpen, setPanelOpen] = useState(false)
  const { pathname } = useLocation()
  const viewerId = useViewerId()
  const nav = useShellNav()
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

  // Whoever is signed in, through the switcher, `?as=` or the tour, gets their
  // presets: Simple Mode and read-aloud on Abba's phone (SUP-04).
  useEffect(() => {
    syncPresets(viewerId)
  }, [viewerId])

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
      <SideRail nav={nav} />
      <div className="flex min-h-dvh min-w-0 flex-col">
        <TopBar home={nav.home} onOpenAccessibility={() => setPanelOpen(true)} />
        <ViewingAsStrip />
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl flex-1 px-4 pb-36 pt-8 outline-none sm:px-6 lg:pb-14 lg:pt-10"
        >
          <Outlet />
        </main>
      </div>
      <BottomNav nav={nav} />
      <ExitFocusButton />
      <QuickPanel open={panelOpen} onOpenChange={setPanelOpen} />
      <TourOverlay />
      <Toaster />
    </div>
  )
}
