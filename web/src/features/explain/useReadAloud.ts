import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Lang } from '@/state/settings'

/* Read-along (EX-02). Uses the device's own voice through the Web Speech API
   when it has one for the reading language; otherwise Doel highlights each
   sentence in turn at a reading pace, so the text still leads (EX-06). */

let cache: SpeechSynthesisVoice[] = []
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null)

function readVoices() {
  const voices = synth()?.getVoices() ?? []
  if (voices.length !== cache.length) cache = voices
  return cache
}

function subscribe(onChange: () => void) {
  const s = synth()
  if (!s) return () => {}
  s.addEventListener('voiceschanged', onChange)
  return () => s.removeEventListener('voiceschanged', onChange)
}

const PREFERRED: Record<Lang, string[]> = { bn: ['bn-bd', 'bn-in', 'bn'], en: ['en-gb', 'en-in', 'en'] }

export function useVoice(lang: Lang): SpeechSynthesisVoice | null {
  const voices = useSyncExternalStore(subscribe, readVoices, () => cache)
  for (const prefix of PREFERRED[lang]) {
    // Device voices only: a remote voice (such as 'Google বাংলা') would send the text to a server.
    const match = voices.find((v) => v.localService && v.lang.toLowerCase().replace('_', '-').startsWith(prefix))
    if (match) return match
  }
  return null
}

export type Speed = 'slow' | 'normal'

export function useReadAloud(sentences: { id: string; text: string }[], lang: Lang) {
  const voice = useVoice(lang)
  const [index, setIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<Speed>('normal')

  useEffect(() => {
    if (!playing || index < 0 || index >= sentences.length) return
    let done = false
    let timer = 0
    const finish = () => {
      if (done) return
      done = true
      if (index + 1 >= sentences.length) {
        setPlaying(false)
        setIndex(-1)
      } else {
        setIndex(index + 1)
      }
    }
    const text = sentences[index].text
    const s = synth()
    if (voice && s) {
      const u = new SpeechSynthesisUtterance(text)
      u.voice = voice
      u.lang = voice.lang
      u.rate = speed === 'slow' ? 0.75 : 0.95
      u.onend = finish
      u.onerror = finish
      s.cancel()
      s.speak(u)
    } else {
      // About the pace of reading aloud slowly.
      const perChar = lang === 'bn' ? 75 : 60
      timer = window.setTimeout(finish, Math.max(1800, text.length * perChar) * (speed === 'slow' ? 1.35 : 1))
    }
    return () => {
      done = true
      window.clearTimeout(timer)
      s?.cancel()
    }
  }, [playing, index, sentences, voice, speed, lang])

  return {
    voice,
    index,
    playing,
    speed,
    setSpeed,
    play: () => {
      setIndex((i) => (i < 0 ? 0 : i))
      setPlaying(true)
    },
    pause: () => setPlaying(false),
    restart: () => {
      setIndex(0)
      setPlaying(true)
    },
    jump: (i: number) => setIndex(Math.max(0, Math.min(sentences.length - 1, i))),
  }
}
