import { Accessibility, Droplet, FlaskConical, House, Palette, Plus, Users, X } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { BrandMark } from '@/components/brand/BrandMark'
import { TimelineIcon } from '@/components/glyphs/TimelineIcon'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Toaster } from '@/components/ui/Toaster'
import { usePerson } from '@/data/hooks'
import { QuickPanel } from '@/features/accessibility/QuickPanel'
import { cn } from '@/lib/cn'
import { useSettings } from '@/state/settings'

type NavId = 'home' | 'timeline' | 'add' | 'family' | 'blood'

const NAV: { id: NavId; to: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: 'home', to: '/home', icon: House },
  { id: 'timeline', to: '/timeline', icon: TimelineIcon },
  { id: 'add', to: '/add', icon: Plus },
  { id: 'family', to: '/family', icon: Users },
  { id: 'blood', to: '/blood/request', icon: Droplet },
]

function SkipLink() {
  const { t } = useTranslation()
  return (
    <a
      href="#main"
      className="sr-only z-[70] rounded-md bg-brand px-4 py-2 font-semibold text-on-brand focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
    >
      {t('shell.skip')}
    </a>
  )
}

function PrototypeRibbon() {
  const { t } = useTranslation()
  return (
    <div
      role="note"
      data-secondary
      className="flex items-center justify-center gap-2 bg-accent-soft px-4 py-1.5 text-center text-[0.8rem] font-semibold leading-snug text-accent-strong"
    >
      <FlaskConical className="size-[1.1em] shrink-0" aria-hidden />
      <span>
        {t('app.prototype')}
        <span className="hidden font-normal sm:inline"> · {t('app.prototypeDetail')}</span>
      </span>
    </div>
  )
}

/** Shows the other language by name, so anyone can find their way back. */
function LanguageToggle() {
  const language = useSettings((s) => s.language)
  const update = useSettings((s) => s.update)
  const next = language === 'bn' ? 'en' : 'bn'
  return (
    <Button variant="ghost" size="sm" onClick={() => update({ language: next })} lang={next}>
      {next === 'en' ? 'English' : 'বাংলা'}
    </Button>
  )
}

function TopBar({ onOpenAccessibility }: { onOpenAccessibility: () => void }) {
  const { t } = useTranslation()
  const { data: rima } = usePerson('rima')
  return (
    <header data-secondary className="sticky top-0 z-30 border-b border-line-soft bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center gap-2 px-4 py-2 sm:px-6">
        <Link to="/home" className="mr-auto rounded-md lg:invisible">
          <BrandMark />
          <span className="sr-only">{t('shell.nav.home')}</span>
        </Link>
        <LanguageToggle />
        <Button variant="secondary" size="sm" onClick={onOpenAccessibility} aria-haspopup="dialog">
          <Accessibility aria-hidden />
          <span className="max-sm:sr-only">{t('shell.accessibility')}</span>
        </Button>
        {rima && (
          <span className="ml-1 inline-flex" title={t('shell.signedInAs')}>
            <PersonAvatar person={rima} size={38} />
            <span className="sr-only">{t('shell.signedInAs')}</span>
          </span>
        )}
      </div>
    </header>
  )
}

function navLabel(t: ReturnType<typeof useTranslation>['t'], id: NavId) {
  return t(`shell.nav.${id}`)
}

/** Phones: five labelled tabs with a raised Add button in the middle. */
function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label={t('shell.navLabel')}
      data-secondary
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 items-end px-1">
        {NAV.map(({ id, to, icon: Icon }) =>
          id === 'add' ? (
            <li key={id} className="flex justify-center">
              <NavLink to={to} className="group -mt-5 flex flex-col items-center gap-1 pb-2">
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'grid size-14 place-items-center rounded-full bg-brand text-on-brand shadow-3 ring-4 ring-surface transition-transform group-active:scale-95',
                        isActive && 'bg-brand-hover',
                      )}
                    >
                      <Icon className="size-7" />
                    </span>
                    <span className="mb-nav-label font-semibold text-brand-strong">{navLabel(t, id)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ) : (
            <li key={id}>
              <NavLink to={to} className="group flex flex-col items-center gap-1 px-1 pb-2 pt-2.5">
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'grid h-8 w-14 place-items-center rounded-full text-muted transition-colors',
                        isActive ? 'bg-brand-soft text-brand-strong' : 'group-hover:text-ink',
                      )}
                    >
                      <Icon className="size-6" />
                    </span>
                    <span className={cn('mb-nav-label', isActive ? 'font-bold text-brand-strong' : 'text-muted')}>
                      {navLabel(t, id)}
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

/** Desktop: a labelled rail with the brand and a prominent Add button. */
function SideRail() {
  const { t } = useTranslation()
  return (
    <aside
      data-secondary
      className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line-soft bg-surface px-4 py-5 lg:flex"
    >
      <Link to="/home" className="rounded-md px-2">
        <BrandMark />
        <span className="sr-only">{t('shell.nav.home')}</span>
      </Link>
      <Button asChild size="lg" className="w-full">
        <NavLink to="/add">
          <Plus aria-hidden />
          {t('shell.addRecord')}
        </NavLink>
      </Button>
      <nav aria-label={t('shell.navLabel')}>
        <ul className="space-y-1">
          {NAV.filter((n) => n.id !== 'add').map(({ id, to, icon: Icon }) => (
            <li key={id}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-12 items-center gap-3 rounded-md px-3 py-2 font-semibold transition-colors',
                    isActive ? 'bg-brand-soft text-brand-strong' : 'text-muted hover:bg-surface-2 hover:text-ink',
                  )
                }
              >
                <Icon className="size-[1.35rem] shrink-0" />
                {navLabel(t, id)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto space-y-1 border-t border-line-soft pt-4 text-sm">
        <Link to="/design" className="flex items-center gap-2 rounded-md px-3 py-2 text-muted hover:bg-surface-2 hover:text-ink">
          <Palette className="size-[1.1em]" aria-hidden />
          {t('shell.designSystem')}
        </Link>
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
      <Button variant="secondary" className="shadow-2" onClick={() => update({ focusMode: false })}>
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
    <div className="min-h-dvh lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <SkipLink />
      <SideRail />
      <div className="flex min-h-dvh min-w-0 flex-col">
        <PrototypeRibbon />
        <TopBar onOpenAccessibility={() => setPanelOpen(true)} />
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl flex-1 px-4 pb-36 pt-6 outline-none sm:px-6 lg:pb-14 lg:pt-8"
        >
          <Outlet />
        </main>
      </div>
      <BottomNav />
      <ExitFocusButton />
      <QuickPanel open={panelOpen} onOpenChange={setPanelOpen} />
      <Toaster />
    </div>
  )
}
