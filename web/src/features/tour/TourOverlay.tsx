import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Droplet, FileText, Hand, MapPin, Palette, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { DoelBadge, DoelPerch } from '@/components/brand/Doel'
import { Button } from '@/components/ui/Button'
import { toast, useToasts } from '@/components/ui/toast'
import { useSession, type ViewerId } from '@/data/session'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useLang } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { pathOf, TOUR_STEPS, useTour, type TourStep } from './store'
import './tour.css'

const EASE = [0.22, 1, 0.36, 1] as const
const TOTAL = TOUR_STEPS.length

/** Where the closing card sends a visitor who wants to see more (plan §5.10, persona switcher). */
const MORE: { key: 'nabila' | 'shahed' | 'design'; to: string; as?: ViewerId; Icon: typeof Droplet }[] = [
  // ?as= too, so a link opened in a new tab shows the same persona.
  { key: 'nabila', to: '/blood?as=nabila', as: 'nabila', Icon: Droplet },
  { key: 'shahed', to: '/bridge-pack?as=shahed', as: 'shahed', Icon: FileText },
  { key: 'design', to: '/design', Icon: Palette },
]

/** At 200% text on a small phone the open card would fill the screen, so it starts as the pill (AX-03). */
const rootRem = () => parseFloat(getComputedStyle(document.documentElement).fontSize)
const isCramped = () => window.innerWidth / rootRem() < 16
/** The open card leaves too little room above it for the top bar and a toast of a few lines (16rem grows with the text). */
const crowds = (card: HTMLElement) => card.getBoundingClientRect().top < 16 * rootRem()

/** Hands focus back to the button that was pressed, or to Next if that button has gone. */
const refocus = (from: HTMLElement, card: HTMLElement | null) =>
  requestAnimationFrame(() =>
    (from.isConnected && !from.matches(':disabled') ? from : card?.querySelector<HTMLElement>('[data-tour-primary]'))?.focus(),
  )

/** Done, current and upcoming steps differ in shape, not only colour (AX-02); the words beside them say the same. */
function StepMarks({ step }: { step: number }) {
  return (
    <span aria-hidden className="flex items-center gap-1">
      {TOUR_STEPS.map((s, i) => (
        <span
          key={s.id}
          className={cn('h-2 rounded-full', i === step ? 'w-5 bg-brand' : i < step ? 'w-2 bg-brand' : 'w-2 border-theme border-muted')}
        />
      ))}
    </span>
  )
}

function Hints({ step }: { step: TourStep }) {
  const { t } = useTranslation()
  // Open where there is room beside the text; on a phone the list waits behind its heading so the screen stays visible.
  const roomy = useMediaQuery('(min-width: 48rem)')
  // Hints quote each button by the name its own screen gives it.
  const hints = t(`tour.steps.${step.id}.hints`, {
    returnObjects: true,
    why: t('home.why'),
    verified: t('detail.verified'),
    whyFlag: t('detail.whyFlag'),
    listen: t('explain.play'),
    late: t('family.late'),
    viewAs: t('persona.title'),
    theme: t('settings.theme.label'),
    textSize: t('settings.textSize.label'),
    simple: t('settings.simple.label'),
  })
  return (
    <details open={roomy} className="group self-start rounded-[16px] bg-surface-2">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-[16px] px-3 py-2 text-[0.9rem] font-semibold [&::-webkit-details-marker]:hidden">
        <Hand className="size-[1.1em] shrink-0 text-brand" aria-hidden />
        {t('tour.tryThis')}
        <ChevronDown className="ms-auto size-[1.1em] shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ul className="space-y-1.5 px-3 pb-3 text-[0.92rem] leading-snug">
        {hints.map((hint) => (
          <li key={hint} className="flex gap-2.5">
            <span aria-hidden className="mt-[0.5em] size-1.5 shrink-0 rounded-full bg-accent" />
            {hint}
          </li>
        ))}
      </ul>
    </details>
  )
}

function MoreToTry({ onPick }: { onPick: (as?: ViewerId) => void }) {
  const { t } = useTranslation()
  return (
    <div>
      <p className="lp-eyebrow">{t('tour.closing.more')}</p>
      <ul className="mt-2 space-y-1.5">
        {MORE.map(({ key, to, as, Icon }) => (
          <li key={key}>
            <Link
              to={to}
              onClick={() => onPick(as)}
              className="group flex min-h-11 items-center gap-3 rounded-[16px] bg-surface-2 px-3 py-2 text-[0.95rem] font-semibold leading-snug transition-colors hover:bg-brand-soft"
            >
              <Icon className="size-[1.15em] shrink-0 text-brand" aria-hidden />
              <span className="min-w-0 flex-1">{t(`tour.closing.${key}`)}</span>
              <ArrowRight className="size-[1.1em] shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * The guided tour (plan §5.10): a small, non-modal card that walks Rima's core
 * flow across the screens, so a judge clicking through alone sees one story.
 * It starts from `?tour=1`, never traps focus and steps aside in Focus Mode.
 */
export function TourOverlay() {
  const { t } = useTranslation()
  const lang = useLang()
  const reduced = useReducedMotionConfig()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params, setParams] = useSearchParams()
  const { active, step, collapsed, start, go, setCollapsed, end } = useTour()

  const cardRef = useRef<HTMLElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const focusCard = useRef(false)
  /** The button that asked for a step, to hand focus back to once the new screen is in. */
  const cameFrom = useRef<HTMLElement | null>(null)

  const wantsTour = params.get('tour') === '1'
  useEffect(() => {
    if (!wantsTour) return
    // The tour follows Rima. A link straight to a later screen starts at that screen's step.
    useSession.getState().setViewer('rima')
    start(Math.max(0, TOUR_STEPS.findIndex((s) => pathOf(s.to) === pathname)), isCramped())
    focusCard.current = true
    const rest = new URLSearchParams(params)
    rest.delete('tour')
    setParams(rest, { replace: true })
  }, [wantsTour, pathname, params, start, setParams])

  // Tell the page a card is floating over it, and how tall it is (see tour.css).
  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const root = document.documentElement
    root.dataset.tour = 'on'
    let wasCramped = isCramped()
    const measure = () => {
      root.style.setProperty('--mb-tour-h', `${card.offsetHeight}px`)
      // Toasts keep their bottom-right corner while the card leaves room beside it (wide screens); otherwise
      // tour.css raises them above the card. 1.5rem margin + max-w-md (28rem) is the Toaster's column.
      const toastLeft = window.innerWidth - 29.5 * rootRem()
      root.toggleAttribute('data-tour-beside', card.getBoundingClientRect().right + 16 <= toastLeft)
      // Step 8 asks for larger text: once the open card would fill a small screen, it steps down to its pill (AX-03).
      const cramped = isCramped()
      if (cramped && !wasCramped) useTour.getState().setCollapsed(true)
      wasCramped = cramped
    }
    // The card resizes when the text size or a phone's width changes; a wider desktop window only moves it.
    const observer = new ResizeObserver(measure)
    observer.observe(card)
    window.addEventListener('resize', measure)
    if (focusCard.current) {
      focusCard.current = false
      card.focus({ preventScroll: true })
    }
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      delete root.dataset.tour
      root.removeAttribute('data-tour-beside')
      root.style.removeProperty('--mb-tour-h')
    }
  }, [active])

  // A toast rises above the open card. Where the card leaves too little room above it the toast would run off the
  // top, so the card steps down to its pill instead (AX-03).
  useEffect(
    () =>
      useToasts.subscribe((s, prev) => {
        const card = cardRef.current
        if (s.toasts.length <= prev.toasts.length || !card || useTour.getState().collapsed) return
        if (document.documentElement.hasAttribute('data-tour-beside')) return
        if (crowds(card)) useTour.getState().setCollapsed(true)
      }),
    [],
  )

  // On a phone, or with very large text, the open card covers much of the screen it describes. Once the visitor
  // reaches for that screen, by touch or by Tab, the card steps down to its pill, so the screen and its focused
  // control are what they see (WCAG 2.4.11). Focus on <main> itself is the shell's, after a navigation.
  useEffect(() => {
    const main = document.getElementById('main')
    const card = cardRef.current
    if (!active || collapsed || !main || !card) return
    const onReach = (event: Event) => {
      if (event.target === main) return
      if (!window.matchMedia('(min-width: 64rem)').matches || crowds(card)) setCollapsed(true)
    }
    main.addEventListener('pointerdown', onReach)
    main.addEventListener('focusin', onReach)
    return () => {
      main.removeEventListener('pointerdown', onReach)
      main.removeEventListener('focusin', onReach)
    }
  }, [active, collapsed, setCollapsed])

  // A new step starts at its title, even when the visitor had scrolled the last one down.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [step])

  // The shell moves focus to <main> after every navigation. When the card asked
  // for it, focus comes back, so the tour can be stepped through by keyboard.
  useEffect(() => {
    if (!cameFrom.current) return
    refocus(cameFrom.current, cardRef.current)
    cameFrom.current = null
  }, [pathname])

  const current = step < TOTAL ? TOUR_STEPS[step] : null
  const away = current !== null && pathOf(current.to) !== pathname
  const count = { n: formatNumber(Math.min(step + 1, TOTAL), lang), total: formatNumber(TOTAL, lang) }
  const title = current ? t(`tour.steps.${current.id}.title`) : t('tour.closing.title')
  const body = current ? t(`tour.steps.${current.id}.body`) : t('tour.closing.body')

  const goTo = (next: number, from: HTMLElement) => {
    go(next)
    // The closing card has no screen of its own: it opens wherever the visitor is.
    const target = next < TOTAL ? TOUR_STEPS[next] : null
    if (target) {
      useSession.getState().setViewer('rima')
      void navigate(target.to)
    }
    if (target && pathOf(target.to) !== pathname) cameFrom.current = from
    else refocus(from, cardRef.current)
  }

  const finish = () => {
    end()
    toast({ title: t('tour.ended'), description: t('tour.endedBody') })
    // The card is gone, so focus goes back to the screen.
    document.getElementById('main')?.focus({ preventScroll: true })
  }

  // Escape minimises the card, and only while focus is inside it, so it never takes the key from a sheet.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || collapsed) return
    setCollapsed(true)
    toggleRef.current?.focus()
  }

  return (
    <>
      <p data-secondary role="status" aria-live="polite" className="sr-only">
        {active &&
          (current
            ? `${t('tour.announce', { ...count, title, body })}${away ? ` ${t('tour.away')}` : ''}`
            : t('tour.announceClosing', { title, body }))}
      </p>
      {active && (
        <div data-secondary className="pointer-events-none fixed inset-x-0 bottom-[var(--mb-tour-bottom)] z-[45] lg:ps-[288px]">
          {/* The same column as <main>. On desktop the card keeps to the start of it, leaving the rest of the screen clear. */}
          <div className="mx-auto w-full max-w-5xl px-3 sm:px-6">
            <motion.section
              ref={cardRef}
              tabIndex={-1}
              aria-label={t('tour.title')}
              onKeyDown={onKeyDown}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className={cn(
                'pointer-events-auto outline-none',
                collapsed
                  ? 'w-fit max-w-full'
                  : 'relative flex max-h-[calc(100dvh-var(--mb-tour-bottom)-6.5rem)] flex-col rounded-[24px] border-theme border-[var(--lp-line-strong)] bg-surface text-ink shadow-3 lg:max-w-[36rem]',
              )}
            >
              {/* Only the words scroll when the card runs out of room (200% text); the buttons below stay in view. */}
              {!collapsed && (
                <div ref={scrollRef} className="min-h-0 overflow-y-auto overscroll-contain px-4 pt-4 pb-1 sm:px-5">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={step}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="grid gap-x-8 gap-y-3 md:max-lg:grid-cols-2 md:max-lg:pe-14"
                    >
                      <div>
                        {/* The heading keeps clear of the minimise button in the corner. */}
                        <div className="flex min-h-11 flex-col justify-center pe-14 md:max-lg:pe-0">
                          {current?.screen && (
                            <p className="lp-eyebrow text-brand-strong">{t('tour.screen', { n: formatNumber(current.screen, lang) })}</p>
                          )}
                          <h2 className="lp-display text-[calc(1.5rem*var(--lp-damp))] md:text-[calc(1.75rem*var(--lp-damp))]">{title}</h2>
                        </div>
                        <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{body}</p>
                        {!current && <p className="mt-2 text-[0.85rem] leading-snug text-muted">{t('tour.closing.switchHint', { viewAs: t('persona.title') })}</p>}
                      </div>
                      {current ? (
                        <Hints step={current} />
                      ) : (
                        <MoreToTry
                          onPick={(as) => {
                            if (as) useSession.getState().setViewer(as)
                            setCollapsed(true)
                          }}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                  {away && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[16px] border-theme border-accent/30 bg-accent-soft py-2 ps-3 pe-2">
                      <p className="flex min-w-0 flex-[1_1_9rem] items-center gap-2 text-[0.9rem] font-semibold leading-snug text-accent-strong">
                        <MapPin className="size-[1.15em] shrink-0" aria-hidden />
                        {t('tour.away')}
                      </p>
                      <Button variant="secondary" size="sm" className="min-h-11" onClick={(e) => goTo(step, e.currentTarget)}>
                        {t('tour.goToStep')}
                      </Button>
                    </div>
                  )}
                  {/* At 200% text the marks drop below the count rather than splitting "Step 4 of 8" across lines. */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <DoelPerch kind="tour" size={52} pose={current ? 'listening' : 'happy'} />
                    <p className="tabular whitespace-nowrap text-[0.9rem] font-semibold leading-snug">{current ? t('tour.stepOf', count) : t('tour.title')}</p>
                    <StepMarks step={step} />
                  </div>
                </div>
              )}

              {/* One button in both states, so focus stays on it: a round minimise button on the card, or the pill itself. */}
              <button
                ref={toggleRef}
                type="button"
                aria-expanded={!collapsed}
                aria-label={collapsed ? undefined : t('tour.minimise')}
                title={collapsed ? undefined : t('tour.minimise')}
                onClick={() => setCollapsed(!collapsed)}
                className={cn(
                  'rounded-full border-theme border-[var(--lp-line-strong)] bg-surface text-ink transition-colors',
                  collapsed
                    ? 'tabular inline-flex min-h-12 items-center gap-2.5 py-1 ps-1.5 pe-3.5 text-[0.95rem] font-semibold leading-snug shadow-2'
                    : 'absolute end-3 top-3 grid size-11 place-items-center hover:bg-surface-2 sm:end-4',
                )}
              >
                {collapsed ? (
                  <>
                    <DoelBadge size={36} />
                    {current ? t('tour.pill', count) : t('tour.pillDone')}
                    <ChevronUp className="size-[1.1em] shrink-0 text-muted" aria-hidden />
                  </>
                ) : (
                  <ChevronDown className="size-5" aria-hidden />
                )}
              </button>

              {!collapsed && (
                <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-2 px-4 pt-3 pb-4 sm:px-5">
                  {/* Two keys, so "Start again" never turns into "End tour" under the visitor's finger. */}
                  {current ? (
                    <Button key="end" variant="ghost" className="-ms-3 px-3" onClick={finish}>
                      {t('tour.end')}
                    </Button>
                  ) : (
                    <Button key="restart" variant="ghost" className="-ms-3 px-3" onClick={(e) => goTo(0, e.currentTarget)}>
                      <RotateCcw aria-hidden />
                      {t('tour.restart')}
                    </Button>
                  )}
                  <div className="ms-auto flex items-center gap-2">
                    <Button
                      variant="secondary"
                      className="max-sm:px-3.5"
                      disabled={step === 0}
                      title={t('tour.back')}
                      onClick={(e) => goTo(step - 1, e.currentTarget)}
                    >
                      <ArrowLeft aria-hidden />
                      <span className="max-sm:sr-only">{t('tour.back')}</span>
                    </Button>
                    {/* Past the last step the same button ends the tour, so a ninth press never loops back to the start. */}
                    <Button data-tour-primary className="whitespace-nowrap" onClick={current ? (e) => goTo(step + 1, e.currentTarget) : finish}>
                      {current ? t('common.next') : t('tour.end')}
                      {current && <ArrowRight aria-hidden />}
                    </Button>
                  </div>
                </div>
              )}
            </motion.section>
          </div>
        </div>
      )}
    </>
  )
}
