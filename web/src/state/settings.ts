import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'

export type Lang = 'bn' | 'en'
export type ThemeId = 'default' | 'dark' | 'contrast' | 'cvd-rg' | 'cvd-by' | 'mono'
export type MotionPref = 'system' | 'reduce' | 'full'
export type FocusSound = 'off' | 'white' | 'pink' | 'brown' | 'rain'

export const THEMES: readonly ThemeId[] = ['default', 'dark', 'contrast', 'cvd-rg', 'cvd-by', 'mono']
export const TEXT_SCALE_MIN = 1
export const TEXT_SCALE_MAX = 2
export const TEXT_SCALE_STEP = 0.25

export interface Settings {
  language: Lang
  theme: ThemeId
  /** 1 = 100%, 2 = 200% (AX-03) */
  textScale: number
  simpleMode: boolean
  dyslexia: boolean
  motion: MotionPref
  focusMode: boolean
  readAloud: boolean
  /** Comfort setting, off by default, never persisted as playing (AX-09) */
  focusSound: FocusSound
  /** 0–1, capped again inside the audio engine */
  soundVolume: number
  /** Minutes before focus sounds fade out; 0 = no timer */
  soundTimer: number
}

export const DEFAULT_SETTINGS: Settings = {
  language: 'bn',
  theme: 'default',
  textScale: 1,
  simpleMode: false,
  dyslexia: false,
  motion: 'system',
  focusMode: false,
  readAloud: false,
  focusSound: 'off',
  soundVolume: 0.4,
  soundTimer: 30,
}

interface SettingsState extends Settings {
  update: (patch: Partial<Settings>) => void
  reset: () => void
}

/** localStorage can be missing or throw (private windows, blocked storage). */
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value)
    } catch {
      /* the app still works, settings just won't be remembered */
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name)
    } catch {
      /* ignore */
    }
  },
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(patch),
      // A reader who chose English must still be able to read the screen after a reset.
      reset: () => set(({ language }) => ({ ...DEFAULT_SETTINGS, language })),
    }),
    {
      name: 'medibridge-settings',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      // Focus Mode and focus sounds always start off after a reload.
      partialize: ({ language, theme, textScale, simpleMode, dyslexia, motion, readAloud, soundVolume, soundTimer }) => ({
        language,
        theme,
        textScale,
        simpleMode,
        dyslexia,
        motion,
        readAloud,
        soundVolume,
        soundTimer,
      }),
    },
  ),
)
