import type { Localized } from '@/data/types'
import { useSettings, type Lang } from '@/state/settings'

export function useLang(): Lang {
  return useSettings((s) => s.language)
}

/** Picks the reader's language from a `{ bn, en }` pair. */
export function useLocalized() {
  const lang = useLang()
  return (text: Localized) => text[lang]
}
