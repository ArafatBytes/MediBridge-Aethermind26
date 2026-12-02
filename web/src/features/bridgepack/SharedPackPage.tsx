import '@/i18n/features'
import { FlaskConical, Printer } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams, useSearchParams } from 'react-router'
import { DoelBadge, DoelPerch } from '@/components/brand/Doel'
import { Button } from '@/components/ui/Button'
import { usePerson, useRecords } from '@/data/hooks'
import type { Lang } from '@/data/types'
import { Wordmark } from '@/components/brand/HeaderBrand'
import { useNow } from '@/hooks/useNow'
import { formatDate } from '@/lib/format'
import { Choice, LanguageOptions } from './Choice'
import { PackSheet, PackSheetSkeleton } from './PackSheet'
import { readShare } from './share'

/** The link opens nothing: said in English and in Bangla, because we cannot know who is reading. */
function InvalidLink() {
  const { i18n } = useTranslation()
  const en = i18n.getFixedT('en')
  const bn = i18n.getFixedT('bn')
  return (
    <main className="lp grid min-h-dvh place-items-center px-4 py-10 text-center">
      <div className="max-w-md space-y-5">
        <div className="flex justify-center">
          <DoelBadge interactive size={112} pose="concerned" />
        </div>
        <div lang="en">
          <h1 className="lp-display lp-h3">{en('pack.shared.invalidTitle')}</h1>
          <p className="mt-2 text-muted">{en('pack.shared.invalidBody')}</p>
        </div>
        <div lang="bn">
          <p className="text-[1.1rem] font-semibold">{bn('pack.shared.invalidTitle')}</p>
          <p className="mt-1 text-muted">{bn('pack.shared.invalidBody')}</p>
        </div>
        <Button asChild>
          <Link to="/">
            <span lang="en">{en('notFound.home')}</span>
            <span aria-hidden>·</span>
            <span lang="bn">{bn('notFound.home')}</span>
          </Link>
        </Button>
        {/* The same honesty note as the shared pack: a cold visitor must also see this is a prototype. */}
        <p role="note" className="flex items-start justify-center gap-1.5 text-[0.85rem] font-semibold leading-snug text-accent-strong">
          <FlaskConical className="mt-[0.1em] size-[1.1em] shrink-0" aria-hidden />
          <span>
            <span lang="en" className="block">
              {en('app.prototype')} · <span className="font-normal">{en('app.prototypeDetail')}</span>
            </span>
            <span lang="bn" className="block">
              {bn('app.prototype')} · <span className="font-normal">{bn('app.prototypeDetail')}</span>
            </span>
          </span>
        </p>
      </div>
    </main>
  )
}

/**
 * What a doctor sees after scanning a Bridge Pack's QR code (BP-04, BP-05):
 * the sheet alone, read-only, outside the app shell. It asks only for the
 * person and their records, so it opens cold on any device, whoever is or is
 * not signed in.
 */
export function SharedPackPage() {
  const { token = '' } = useParams()
  const [params] = useSearchParams()
  const { i18n } = useTranslation()
  // The page speaks the pack's language, English first: its reader may not read Bangla (SUP-11).
  const [lang, setLang] = useState<Lang>('en')
  const t = i18n.getFixedT(lang)
  const now = useNow()
  const { personId, purpose, until } = readShare(token, params, now)
  const person = usePerson(personId)
  const records = useRecords(personId)
  const loading = person.isPending || records.isPending

  if (!loading && (!person.data || !records.data?.length)) return <InvalidLink />

  return (
    <div lang={lang} className="lp relative isolate min-h-dvh">
      <div aria-hidden className="lp-backdrop">
        <div className="lp-aurora">
          <span />
          <span />
          <span />
        </div>
      </div>

      <header className="px-3 pt-3 sm:px-6">
        <div className="lp-glass mx-auto flex max-w-[58rem] flex-wrap items-center gap-x-5 gap-y-3 rounded-[28px] px-4 py-3">
          <Wordmark />
          <DoelPerch pose="listening" size={72} language={lang} />
          <div className="min-w-0 flex-[1_1_14rem]">
            <h1 className="font-semibold leading-snug">{t('pack.shared.title')}</h1>
            <p className="text-[0.9rem] leading-snug text-muted tabular">
              {t('pack.shared.expires', {
                date: formatDate(until, lang, { day: 'numeric', month: 'long', year: 'numeric' }),
              })}
            </p>
          </div>
          <Choice label={t('pack.language')} hideLabel value={lang} onChange={setLang}>
            <LanguageOptions />
          </Choice>
          <Button onClick={() => window.print()} disabled={loading}>
            <Printer aria-hidden />
            {t('pack.print')}
          </Button>
        </div>
      </header>

      <main className="mx-auto box-content max-w-[58rem] space-y-4 px-3 pb-14 pt-5 sm:px-6">
        <p role="note" className="flex items-start justify-center gap-1.5 text-[0.85rem] font-semibold leading-snug text-accent-strong">
          <FlaskConical className="mt-[0.1em] size-[1.1em] shrink-0" aria-hidden />
          <span>
            {t('app.prototype')} · <span className="font-normal">{t('app.prototypeDetail')} {t('pack.shared.sample')}</span>
          </span>
        </p>
        {loading || !person.data || !records.data ? (
          <PackSheetSkeleton />
        ) : (
          <PackSheet person={person.data} records={records.data} purpose={purpose} lang={lang} now={now} />
        )}
      </main>
    </div>
  )
}
