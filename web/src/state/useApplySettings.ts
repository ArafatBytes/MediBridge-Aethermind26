import { useEffect, useSyncExternalStore } from 'react'
import { useShallow } from 'zustand/react/shallow'
import i18n from '@/i18n'
import { useSettings, type ThemeId } from './settings'

const THEME_COLOR: Record<ThemeId, string> = {
  default: '#0B5E5E',
  dark: '#0A1517',
  contrast: '#00403D',
  'cvd-rg': '#0B5E5E',
  'cvd-by': '#0B5E5E',
  mono: '#1F1F1F',
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function systemPrefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/**
 * Mirrors the accessibility settings onto <html> as data attributes and CSS
 * variables, so every screen restyles instantly with no reload (AX-18).
 * Returns whether motion should be reduced, for Motion's MotionConfig.
 */
export function useApplySettings() {
  const { language, theme, textScale, simpleMode, dyslexia, motion, focusMode } = useSettings(
    useShallow((s) => ({
      language: s.language,
      theme: s.theme,
      textScale: s.textScale,
      simpleMode: s.simpleMode,
      dyslexia: s.dyslexia,
      motion: s.motion,
      focusMode: s.focusMode,
    })),
  )

  const systemReduced = useSyncExternalStore(subscribeReducedMotion, systemPrefersReducedMotion, () => false)
  const reducedMotion = motion === 'reduce' || (motion === 'system' && systemReduced)

  useEffect(() => {
    const root = document.documentElement
    root.lang = language
    root.dataset.theme = theme
    root.style.setProperty('--mb-text-scale', String(textScale))
    root.dataset.simple = String(simpleMode)
    root.dataset.dyslexia = String(dyslexia)
    root.dataset.focusMode = String(focusMode)
    if (reducedMotion) root.dataset.motion = 'reduce'
    else delete root.dataset.motion

    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  }, [language, theme, textScale, simpleMode, dyslexia, focusMode, reducedMotion])

  useEffect(() => {
    if (i18n.language !== language) void i18n.changeLanguage(language)
  }, [language])

  return { reducedMotion }
}
