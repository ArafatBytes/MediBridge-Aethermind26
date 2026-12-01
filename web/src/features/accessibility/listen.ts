import { useCallback, useEffect, useRef, useState } from 'react'
import { useVoice } from '@/features/explain/useReadAloud'
import { useLang } from '@/i18n/useLocalized'
import type { Lang } from '@/state/settings'

/* Read-aloud on every screen (AX-06), with the device's own voice only: the
   Web Speech API's speechSynthesis, and never a voice that works by sending
   the text to a server. */

// Labels and captions too, so a control's name is read with its hint, and the chosen option of each choice.
const BLOCKS = 'h1,h2,h3,h4,h5,h6,p,li,td,th,dt,dd,label,legend,figcaption,[role="alert"],[role="radio"][aria-checked="true"]'
const BANGLA = /[ঀ-৿]/

const synth = () => ('speechSynthesis' in window ? window.speechSynthesis : null)

/**
 * The words of a screen in reading order, one sentence per entry: headings,
 * paragraphs, list items, table cells, labels, alerts and chosen options. Text that is hidden from
 * screen readers or not rendered is left out.
 */
export function readableText(root: HTMLElement): string[] {
  const blocks: string[] = []
  let owner: Element | null = null
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement
    const block = parent?.closest(BLOCKS)
    // checkVisibility is missing in Safari before 17.4; there, rendered-but-hidden text is simply read too.
    const shown = parent?.checkVisibility?.({ visibilityProperty: true }) ?? true
    if (!parent || !block || parent.closest('[aria-hidden="true"]') || !shown) continue
    if (block !== owner) {
      blocks.push('')
      owner = block
    }
    blocks[blocks.length - 1] += ` ${node.nodeValue}`
  }
  // Short pieces: a long utterance is hard to stop, and each piece can take the voice that suits its script.
  return blocks.flatMap((text) => text.replace(/\s+/g, ' ').trim().replace(/([।.!?])\s/g, '$1\n').split('\n')).filter(Boolean)
}

/** The device's own voice for a language. A remote voice would send the text to a server, so it is never used. */
function useDeviceVoice(lang: Lang) {
  const voice = useVoice(lang)
  if (!voice || voice.localService) return voice
  return synth()?.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith(lang)) ?? null
}

/** The device has one speech queue. Whoever speaks last owns it, and the one it cut off is told so here, because a
    cancelled utterance does not always fire its end event. */
let speaker: { release: () => void } | null = null

/** Speaks short pieces of text one after another, and can be stopped at any point. */
export function useSpeaker() {
  const lang = useLang()
  const bn = useDeviceVoice('bn')
  const en = useDeviceVoice('en')
  const own = lang === 'bn' ? bn : en
  const [speaking, setSpeaking] = useState(false)
  // Chrome stops sending events for an utterance once it is garbage-collected, so the queue is kept here.
  const queue = useRef<SpeechSynthesisUtterance[]>([])
  const self = useRef({
    release: () => {
      queue.current = []
      setSpeaking(false)
    },
  })

  const stop = useCallback(() => {
    // Only the owner may silence the queue: another Listen button may be speaking.
    if (speaker === self.current) synth()?.cancel()
    self.current.release()
  }, [])

  useEffect(() => stop, [stop])

  const say = (chunks: string[]) => {
    const engine = synth()
    if (!engine || !own || chunks.length === 0) return
    engine.cancel()
    if (speaker !== self.current) speaker?.release()
    speaker = self.current
    const utterances = chunks.map((text) => {
      // Bangla letters go to the Bangla voice and Latin text to the English one.
      const voice = (BANGLA.test(text) ? bn : en) ?? own
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.rate = 0.95
      return utterance
    })
    const last = utterances[utterances.length - 1]
    // An older queue that was cancelled ends too; only the current one may clear the state.
    last.onend = last.onerror = () => {
      if (queue.current === utterances) self.current.release()
    }
    queue.current = utterances
    for (const utterance of utterances) engine.speak(utterance)
    setSpeaking(true)
  }

  return { voice: own, speaking, say, stop }
}
