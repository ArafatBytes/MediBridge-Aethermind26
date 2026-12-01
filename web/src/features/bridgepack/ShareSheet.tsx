import { CircleCheck, Copy, FlaskConical, Link2Off, RotateCcw, TriangleAlert } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { toast } from '@/components/ui/toast'
import type { Person } from '@/data/types'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { addDays } from '@/lib/dates'
import { formatDate } from '@/lib/format'
import { formatClock } from '@/lib/time'
import type { Purpose } from './buildPack'
import { Choice, ChoiceOption } from './Choice'
import { DEFAULT_EXPIRY, EXPIRY_DAYS, sharePath, type ExpiryId } from './share'

interface ShareSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  person: Person
  purpose: Purpose
}

/** Share the pack with a doctor: a QR code (BP-04) and a link that expires and can be switched off (BP-05). */
export function ShareSheet({ open, onOpenChange, person, purpose }: ShareSheetProps) {
  const { t } = useTranslation()
  const L = useLocalized()
  const lang = useLang()
  const now = useNow()
  const [expiry, setExpiry] = useState<ExpiryId>(DEFAULT_EXPIRY)
  const [stopped, setStopped] = useState(false)
  const [copy, setCopy] = useState<'copied' | 'copyFailed' | null>(null)

  const of = L(person.forms.possessive)
  const until = addDays(now, EXPIRY_DAYS[expiry])
  // The link carries the chosen day, so the doctor's view shows the same date as this sheet.
  const url = window.location.origin + sharePath(person.id, purpose, until)
  const untilClock = `${until.getHours()}:${String(until.getMinutes()).padStart(2, '0')}`

  const copyLink = async () => {
    let result: 'copied' | 'copyFailed' = 'copied'
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // The clipboard is missing on plain-http pages and can be refused: say so instead of failing silently.
      result = 'copyFailed'
    }
    setCopy(result)
    toast({ title: t(`pack.shareSheet.${result}`), tone: result === 'copied' ? 'success' : 'danger' })
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        // A fresh look each time: "Link copied" from an earlier opening would be untrue.
        if (!o) setCopy(null)
        onOpenChange(o)
      }}
      title={t('pack.share')}
      description={t('pack.shareSheet.description', { of })}
    >
      <div className="space-y-6">
        {stopped ? (
          <div role="status" className="flex items-start gap-3 rounded-[20px] bg-surface-2 p-4">
            <Link2Off className="mt-0.5 size-6 shrink-0 text-muted" aria-hidden />
            <div>
              <p className="text-[1.1rem] font-semibold">{t('pack.shareSheet.stopped')}</p>
              <p className="text-muted">{t('pack.shareSheet.stoppedBody')}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-3 text-center">
              {/* Black on white in every theme: a phone camera needs that contrast to read the code. */}
              <div className="mx-auto w-fit rounded-[20px] border-theme border-[var(--lp-line-strong)] bg-white p-4">
                <QRCodeSVG value={url} size={208} level="M" title={t('pack.shareSheet.qrLabel', { of })} className="block h-auto max-w-full" />
              </div>
              <p className="mx-auto max-w-xs text-[0.95rem] text-muted">{t('pack.shareSheet.scan')}</p>
            </div>

            <div>
              <p className="lp-eyebrow">{t('pack.shareSheet.link')}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 rounded-[20px] bg-surface-2 p-3 ps-4">
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  lang="en"
                  className="min-w-0 flex-[1_1_12rem] break-all font-semibold text-brand-strong underline underline-offset-4"
                >
                  {url}
                </a>
                <Button variant="secondary" size="sm" onClick={copyLink}>
                  <Copy aria-hidden />
                  {t('pack.shareSheet.copy')}
                </Button>
              </div>
              {/* Said inside the sheet as well as in the toast: an open dialog hides the toast from screen readers. */}
              <p role="status" className="mt-1.5 flex min-h-6 items-center gap-1.5 text-[0.9rem] font-semibold">
                {copy === 'copied' && <CircleCheck className="size-[1.15em] shrink-0 text-brand" aria-hidden />}
                {copy === 'copyFailed' && <TriangleAlert className="size-[1.15em] shrink-0 text-danger" aria-hidden />}
                {copy ? t(`pack.shareSheet.${copy}`) : null}
              </p>
            </div>

            <div>
              <Choice label={t('pack.shareSheet.expiry')} value={expiry} onChange={setExpiry}>
                {(Object.keys(EXPIRY_DAYS) as ExpiryId[]).map((id) => (
                  <ChoiceOption key={id} value={id}>
                    {t(`pack.shareSheet.expiryOption.${id}`)}
                  </ChoiceOption>
                ))}
              </Choice>
              <p aria-live="polite" className="mt-2 tabular">
                {t('pack.shareSheet.until', {
                  date: formatDate(until, lang, { day: 'numeric', month: 'long', year: 'numeric' }),
                  time: formatClock(untilClock, lang),
                })}
              </p>
            </div>
          </>
        )}

        {/* One button that changes its words, so keyboard focus stays where it was. */}
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => {
            setStopped(!stopped)
            setCopy(null)
          }}
        >
          {stopped ? <RotateCcw aria-hidden /> : <Link2Off aria-hidden />}
          {stopped ? t('pack.shareSheet.again') : t('pack.shareSheet.stop')}
        </Button>

        <p className="flex items-start gap-2 rounded-md bg-accent-soft p-3 text-sm font-semibold text-accent-strong">
          <FlaskConical className="mt-0.5 size-[1.15em] shrink-0" aria-hidden />
          {t('pack.shareSheet.honest')}
        </p>
      </div>
    </Sheet>
  )
}
