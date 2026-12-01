import { AudioLines, Square, Volume2 } from 'lucide-react'
import { useEffect, useRef, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/Button'
import { toast } from '@/components/ui/toast'
import i18n from '@/i18n'
import { cn } from '@/lib/cn'
import { useSettings } from '@/state/settings'
import { refocus } from './focus'
import { readableText, useSpeaker } from './listen'
import { FADE_OUT, playSound, setSoundVolume, stopSound } from './soundEngine'
import './access.css'

// The top bar is one row even on a 320px phone at 200% text, so these stay small and icon-first, but never under
// 40px. Simple Mode's larger target waits for a screen with the room for it (400px and up).
const barButton =
  'inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-full border text-[0.9rem] font-semibold leading-tight ' +
  'transition-colors min-[400px]:simple:h-12 min-[400px]:simple:min-w-12 [&_svg]:size-5 [&_svg]:shrink-0'

/**
 * Keeps the focus sound in step with the settings (AX-09). It lives in the app
 * shell, so the sound carries on while the reader moves between screens.
 */
function useFocusSound() {
  const sound = useSettings((s) => s.focusSound)
  const volume = useSettings((s) => s.soundVolume)
  const timer = useSettings((s) => s.soundTimer)
  const update = useSettings((s) => s.update)
  const playing = sound !== 'off'

  useEffect(() => {
    if (sound === 'off') stopSound()
    else playSound(sound, useSettings.getState().soundVolume)
  }, [sound])

  useEffect(() => setSoundVolume(volume), [volume])

  // The timer runs from the moment a sound starts (or the timer is changed), not from each switch of sound.
  useEffect(() => {
    if (!playing || timer <= 0) return
    const id = window.setTimeout(() => {
      stopSound(FADE_OUT)
      update({ focusSound: 'off' })
      toast({ title: i18n.t('access.focus.timerDone') })
    }, timer * 60_000)
    return () => window.clearTimeout(id)
  }, [playing, timer, update])

  // Outside the shell (the landing page, a shared pack) there is no Stop button, so the sound ends with it.
  useEffect(() => () => update({ focusSound: 'off' }), [update])
  useEffect(() => stopSound, [])
}

/**
 * Accessibility controls that sit in the top bar on every screen: the Listen
 * button (AX-06) and the focus-sound indicator (AX-09).
 */
export function AccessibilityExtras() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const focusSound = useSettings((s) => s.focusSound)
  const readAloud = useSettings((s) => s.readAloud)
  const simpleMode = useSettings((s) => s.simpleMode)
  const focusMode = useSettings((s) => s.focusMode)
  const update = useSettings((s) => s.update)
  const { voice, speaking, say, stop } = useSpeaker()
  const textScale = useSettings((s) => s.textScale)
  const listenRef = useRef<HTMLButtonElement>(null)
  const floatRef = useRef<HTMLDivElement>(null)
  useFocusSound()

  const playing = focusSound !== 'off'
  // The explainer has its own read-along player (EX-02).
  const canListen = (readAloud || simpleMode) && !pathname.endsWith('/explain')

  // Reading belongs to the screen it started on, and to the setting that offers it.
  useEffect(() => stop, [pathname, canListen, stop])

  // Each Stop takes itself away, so focus goes on to the next control still in view: the other stop button, Listen,
  // the Accessibility button, or the screen itself.
  const away = (button: Element) =>
    refocus(
      button,
      ...Array.from(floatRef.current?.querySelectorAll('button') ?? []),
      listenRef.current,
      document.querySelector<HTMLElement>('header [aria-haspopup="dialog"]'),
      document.getElementById('main'),
    )
  const silence = (event: MouseEvent<HTMLButtonElement>) => {
    away(event.currentTarget)
    update({ focusSound: 'off' })
  }
  const quiet = (event: MouseEvent<HTMLButtonElement>) => {
    away(event.currentTarget)
    stop()
  }
  const listen = () => {
    if (speaking) {
      stop()
      return
    }
    const main = document.getElementById('main')
    if (voice && main) say(readableText(main))
    // Never fail silently: say why, and point to the read-along that needs no voice (EX-06).
    else toast({ title: t('access.listen.noVoiceTitle'), description: t('access.listen.noVoiceBody') })
  }
  const soundHint = playing ? t('access.focus.stopHint', { sound: t(`access.sound.${focusSound}`) }) : ''
  // At large text a labelled pill would cover much of a small screen, so the floating stops keep to their icon.
  const roomy = textScale < 1.5
  const floating = cn('pointer-events-auto shadow-2', !roomy && 'aspect-square px-0 simple:px-0')

  return (
    <>
      {playing && (
        <button
          type="button"
          onClick={silence}
          aria-label={soundHint}
          title={soundHint}
          // Below 400px the bar has room for one extra button and Listen keeps its place (WCAG 3.2.6); the sound's
          // stop then floats above the bottom bar instead.
          className={cn(barButton, 'border-transparent bg-brand text-on-brand hover:bg-brand-hover', canListen && 'max-[400px]:hidden')}
        >
          <AudioLines className="ax-playing" aria-hidden />
        </button>
      )}
      {canListen && (
        <button
          ref={listenRef}
          type="button"
          onClick={listen}
          title={speaking ? undefined : t('access.listen.button')}
          className={cn(
            barButton,
            'sm:px-3.5',
            speaking
              ? 'border-transparent bg-[var(--lp-pill)] text-[var(--lp-on-pill)]'
              : 'border-[var(--lp-line-strong)] hover:bg-[var(--lp-card-solid)]',
          )}
        >
          {speaking ? <Square aria-hidden /> : <Volume2 aria-hidden />}
          <span className="max-sm:sr-only">{speaking ? t('access.listen.buttonStop') : t('access.listen.buttonShort')}</span>
        </button>
      )}
      {/* Anything that makes sound must stay stoppable on screen (WCAG 1.4.2): in Focus Mode, which hides the top bar,
          and on a narrow phone, where the bar has no room for the sound button. The start side keeps clear of the
          "Turn off Focus Mode" button at the top right. */}
      {((playing && (focusMode || canListen)) || (focusMode && speaking)) &&
        createPortal(
          <div
            ref={floatRef}
            className={cn(
              'pointer-events-none fixed start-4 end-4 z-50 flex flex-wrap gap-2',
              focusMode
                ? 'bottom-[max(16px,env(safe-area-inset-bottom))]'
                : 'bottom-[calc(64px+2.5rem+env(safe-area-inset-bottom))] min-[400px]:hidden',
            )}
          >
            {playing && (
              <Button
                className={floating}
                onClick={silence}
                aria-label={roomy ? undefined : soundHint}
                title={soundHint}
              >
                <AudioLines className="ax-playing" aria-hidden />
                {roomy && t('access.focus.stopSound')}
              </Button>
            )}
            {focusMode && speaking && (
              <Button
                className={floating}
                onClick={quiet}
                aria-label={roomy ? undefined : t('access.listen.buttonStop')}
              >
                <Square aria-hidden />
                {roomy && t('access.listen.buttonStop')}
              </Button>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}
