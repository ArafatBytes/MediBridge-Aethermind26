import { Copy, Share2 } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useLocalized } from '@/i18n/useLocalized'
import { INVITE } from './copy'

export function ShareLink({ path, receipt = false }: { path: string; receipt?: boolean }) {
  const L = useLocalized()
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState<'copied' | 'manual' | null>(null)
  const url = new URL(path, window.location.origin).href
  function manualCopy() {
    field.current?.focus()
    field.current?.select()
    setNotice('manual')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setNotice('copied')
    } catch {
      manualCopy()
    }
  }
  async function share() {
    try {
      await navigator.share({ title: 'MediBridge', text: L(receipt ? INVITE.receiptText : INVITE.sharedText), url })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) manualCopy()
    }
  }
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {L(receipt ? INVITE.receipt : INVITE.link)}
      </label>
      <input
        id={id}
        ref={field}
        readOnly
        lang="en"
        dir="ltr"
        value={url}
        onFocus={(e) => e.target.select()}
        className="mt-2 w-full min-w-0 rounded-xl border-theme border-line bg-surface-2 px-3 py-3 text-sm text-ink"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={copy}>
          <Copy aria-hidden />
          {L(INVITE.copy)}
        </Button>
        {typeof navigator.share === 'function' && (
          <Button variant="secondary" onClick={share}>
            <Share2 aria-hidden />
            {L(INVITE.share)}
          </Button>
        )}
      </div>
      <p role="status" className="mt-2 text-sm font-medium text-brand-strong">
        {notice && L(INVITE[notice])}
      </p>
    </div>
  )
}
