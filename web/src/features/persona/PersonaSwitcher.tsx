import { ChevronDown, CircleCheck, Compass, Eye, MailPlus, RotateCcw, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { Sheet } from '@/components/ui/Sheet'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/toast'
import { usePeople, useViewerId } from '@/data/hooks'
import { useSession, VIEWER_IDS, type ViewerId } from '@/data/session'
import type { Person } from '@/data/types'
import { SignOutButton } from '@/features/account/SignOutButton'
import { ProMembership } from '@/features/invite/ProMembership'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { ageInYears, PERSONA_HOME, resetDemo, selfName, switchPersona, takeResetNotice } from './personas'

function usePeopleById() {
  const people = usePeople()
  return Object.fromEntries((people.data ?? []).map((p) => [p.id, p])) as Record<string, Person | undefined>
}

/** Switch persona, open their home and confirm it, presets included (plan §5.10). */
function useSwitchTo() {
  const { t } = useTranslation()
  const L = useLocalized()
  const navigate = useNavigate()
  const byId = usePeopleById()
  return async (id: ViewerId) => {
    const home = PERSONA_HOME[id]
    // No screen may render for a viewer it was not made for: Family has no page for Abba, and Home
    // sends Nabila and Shahed away. So the old screen goes first and the viewer changes once the new
    // one is committed; only when Home would send the current viewer away does the viewer go first.
    const viewerFirst = home === '/home' && PERSONA_HOME[useSession.getState().viewerId] !== '/home'
    const early = viewerFirst ? switchPersona(id) : null
    await navigate(home, { flushSync: true })
    const presets = viewerFirst ? early : switchPersona(id)
    // The path may not change (Abba's Home to Rima's), so the shell would not move focus: do it here,
    // so keyboard and screen-reader users start at the top of the new app (WCAG 2.4.3).
    document.getElementById('main')?.focus({ preventScroll: true })
    const person = byId[id]
    toast({
      title: t('persona.switched', { name: person ? L(selfName(person)) : '' }),
      description: presets === 'on' ? t('persona.presetsOn') : presets === 'back' ? t('persona.presetsBack') : undefined,
      tone: 'success',
    })
  }
}

/**
 * Arrow keys move between the personas, with one Tab stop for the group (WAI-ARIA radio group).
 * Unlike a form radio, arrowing does not choose: choosing reloads the whole app as someone else,
 * so it waits for Space, Enter or a tap.
 */
function moveFocus(e: KeyboardEvent<HTMLButtonElement>) {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
  const group = e.currentTarget.closest('[role="radiogroup"]')
  if (!step || !group) return
  e.preventDefault()
  const radios = [...group.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
  const from = radios.indexOf(e.currentTarget)
  radios[(from + step + radios.length) % radios.length]?.focus()
}

function PersonaChoice({ person, current, onChoose }: { person: Person; current: boolean; onChoose: () => void }) {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const now = useNow()
  const id = person.id as ViewerId
  return (
    <button
      type="button"
      role="radio"
      aria-checked={current}
      tabIndex={current ? 0 : -1}
      onClick={onChoose}
      onKeyDown={moveFocus}
      className={cn(
        'flex w-full items-start gap-3.5 rounded-[20px] border-theme p-4 text-start transition-colors',
        current
          ? 'border-brand bg-brand-soft'
          : 'border-[var(--lp-line-strong)] bg-surface hover:border-[var(--lp-ink)]/30 hover:bg-surface-2',
      )}
    >
      <PersonAvatar person={person} size={48} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="text-[1.15rem] font-semibold leading-snug">{L(person.name)}</span>
          {current && (
            <Chip tone="brand" className="leading-[1.7]">
              <CircleCheck aria-hidden />
              {t('persona.current')}
            </Chip>
          )}
        </span>
        <span className="tabular block text-sm text-muted">
          {t('family.ageYears', { y: formatNumber(ageInYears(person.birthDate, now), lang) })} · {L(person.city)}
        </span>
        <span className="mt-2 block text-[0.95rem] leading-relaxed">{t(`persona.who.${id}.situation`)}</span>
        <span className="mt-2 block text-sm leading-relaxed text-muted">
          <span className="font-semibold text-ink">{t('persona.sees')}</span> {t(`persona.who.${id}.sees`)}
        </span>
      </span>
    </button>
  )
}

/** The persona switcher in the top bar: who is "signed in", and a sheet to become someone else (plan §5.10). */
export function PersonaSwitcher() {
  const { t } = useTranslation()
  const L = useLocalized()
  const viewerId = useViewerId()
  const byId = usePeopleById()
  const switchTo = useSwitchTo()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const viewer = byId[viewerId]

  // The shared Sheet has no trigger of its own to hand focus back to, so the
  // button takes it when the sheet closes (WCAG 2.4.3).
  useEffect(() => {
    if (wasOpen.current && !open) buttonRef.current?.focus()
    wasOpen.current = open
  }, [open])

  // The first page after "Reset the demo" says that it worked.
  useEffect(() => {
    if (takeResetNotice()) toast({ title: t('persona.resetDone'), description: t('persona.resetDoneBody'), tone: 'success' })
  }, [t])

  if (!viewer) return <Skeleton className="size-11 shrink-0 rounded-full" />

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        // Simple Mode makes it a 56px target, like the buttons beside it: it is one of the ways out (AX-05).
        className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-[var(--lp-line-strong)] p-0.5 transition-colors hover:bg-[var(--lp-card-solid)] sm:pe-3 simple:min-h-14 simple:p-[7px] simple:sm:pe-4"
      >
        <span className="sr-only">{t('persona.open')}</span>
        <PersonAvatar person={viewer} size={40} />
        <span className="text-[0.9rem] font-semibold leading-tight max-sm:sr-only">{L(selfName(viewer))}</span>
        <ChevronDown className="size-4 shrink-0 text-muted max-sm:hidden" aria-hidden />
      </button>

      <Sheet open={open} onOpenChange={setOpen} title={t('persona.title')} description={t('persona.hint')}>
        <div role="radiogroup" aria-label={t('persona.title')} className="space-y-2.5">
          {VIEWER_IDS.map((id) => {
            const person = byId[id]
            return person ? (
              <PersonaChoice
                key={id}
                person={person}
                current={id === viewerId}
                onChoose={() => {
                  setOpen(false)
                  void switchTo(id)
                }}
              />
            ) : null
          })}
        </div>

        {/* Phones keep Invite here rather than in the dock; desktop has it in the side rail. */}
        <Button asChild variant="secondary" className="mt-5 w-full lg:hidden">
          <Link to="/invite" onClick={() => setOpen(false)}>
            <MailPlus aria-hidden />
            {t('shell.nav.invite')}
          </Link>
        </Button>
        {open && <ProMembership onOpen={() => setOpen(false)} />}
        <section aria-labelledby="persona-demo" className="mt-6 border-t border-[var(--lp-line)] pt-5">
          <h3 id="persona-demo" className="lp-eyebrow">
            {t('persona.demo')}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild variant="secondary" className="flex-[1_1_14rem]">
              {/* The tour is Rima's story, so it starts from her app. */}
              <Link
                to="/home?tour=1"
                onClick={() => {
                  switchPersona('rima')
                  setOpen(false)
                }}
              >
                <Compass aria-hidden />
                {t('persona.tour')}
              </Link>
            </Button>
            <Button variant="secondary" className="flex-[1_1_14rem]" onClick={resetDemo}>
              <RotateCcw aria-hidden />
              {t('persona.reset')}
            </Button>
          </div>
          <p className="mt-2.5 text-sm text-muted">{t('persona.resetHint')}</p>
          <SignOutButton className="mt-3" />
        </section>
      </Sheet>
    </>
  )
}

/** A slim strip under the top bar while the app is shown as someone other than Rima, with the way back. */
export function ViewingAsStrip() {
  const { t } = useTranslation()
  const L = useLocalized()
  const viewerId = useViewerId()
  const byId = usePeopleById()
  const switchTo = useSwitchTo()
  const viewer = byId[viewerId]
  const { rima } = byId
  if (viewerId === 'rima' || !viewer || !rima) return null

  return (
    <aside data-secondary aria-label={t('persona.title')} className="px-3 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[24px] border-theme border-accent/30 bg-accent-soft py-2 ps-4 pe-2">
        <p className="flex min-w-0 flex-[1_1_12rem] items-center gap-2.5 font-semibold leading-snug text-accent-strong">
          <Eye className="size-5 shrink-0" aria-hidden />
          {t('persona.viewingAs', { name: L(selfName(viewer)) })}
        </p>
        <Button variant="secondary" size="sm" onClick={() => void switchTo('rima')}>
          <Undo2 aria-hidden />
          {t('persona.backTo', { name: L(rima.shortName) })}
        </Button>
      </div>
    </aside>
  )
}
