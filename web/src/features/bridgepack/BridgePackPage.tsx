import { useQueries } from '@tanstack/react-query'
import { Plus, Printer, QrCode } from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { DoelBadge } from '@/components/brand/Doel'
import { PageHeader } from '@/components/layout/PageHeader'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useFamily, usePeople } from '@/data/hooks'
import { dataSource } from '@/data/source'
import type { Lang } from '@/data/types'
import { useNow } from '@/hooks/useNow'
import { useLocalized } from '@/i18n/useLocalized'
import { DEFAULT_PURPOSE, PURPOSES, type Purpose } from './buildPack'
import { Choice, ChoiceOption, LanguageOptions } from './Choice'
import { PackSheet, PackSheetSkeleton } from './PackSheet'
import { ShareSheet } from './ShareSheet'

const EASE = [0.22, 1, 0.36, 1] as const

function Rise({ i, children }: { i: number; children: ReactNode }) {
  const reduced = useReducedMotionConfig()
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ delay: i * 0.06, duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/**
 * The Bridge Pack: a person's whole history on one page, for a new doctor, a
 * second opinion or treatment abroad (BP-01–05). Shahed's reason to open the app.
 */
export function BridgePackPage() {
  const { t } = useTranslation()
  const L = useLocalized()
  const now = useNow()
  const family = useFamily()
  const people = usePeople()
  const members = family.data?.members ?? []
  // Every member's records at once (a hook cannot be called per member); the same cache entries as useRecords().
  const recordQueries = useQueries({
    queries: members.map((m) => ({ queryKey: ['records', m.personId], queryFn: () => dataSource.getRecords(m.personId) })),
  })
  const [chosen, setChosen] = useState<string>()
  const [purpose, setPurpose] = useState<Purpose>(DEFAULT_PURPOSE)
  // English first: the reader is a doctor who may not read Bangla (SUP-11).
  const [packLang, setPackLang] = useState<Lang>('en')
  const [shareOpen, setShareOpen] = useState(false)
  const shareButton = useRef<HTMLButtonElement>(null)
  const shareWasOpen = useRef(false)

  // The shared Sheet does not hand focus back to the button that opened it, so this screen does:
  // a keyboard user carries on from where they were (WCAG 2.4.3).
  useEffect(() => {
    if (shareWasOpen.current && !shareOpen) shareButton.current?.focus()
    shareWasOpen.current = shareOpen
  }, [shareOpen])

  const recordsOf = (id?: string) => recordQueries[members.findIndex((m) => m.personId === id)]?.data ?? []
  // Only people with records can have a pack; the account's focus person opens first (Nasima for Shahed).
  const candidates = members.filter((m) => recordsOf(m.personId).length > 0).map((m) => m.personId)
  const focusId = family.data?.focusPersonId
  const personId = [chosen, focusId, candidates[0]].find((id) => id && candidates.includes(id)) ?? focusId
  const byId = (id?: string) => people.data?.find((p) => p.id === id)
  const person = byId(personId)
  const records = recordsOf(personId)
  const loading = family.isPending || people.isPending || recordQueries.some((q) => q.isPending)

  return (
    // Below the large breakpoint a dock covers the foot of the screen: a control reached with Tab
    // stops above it, so focus is never hidden (WCAG 2.4.11).
    <div className="space-y-8">
      <Rise i={0}>
        <PageHeader
          companion={records.length ? 'listening' : undefined}
          eyebrow={t('pack.title')}
          title={
            <>
              {t('pack.heading')} <em className="lp-italic">{t('pack.headingEm')}</em>
            </>
          }
          sub={t('pack.sub')}
        />
      </Rise>

      {loading ? (
        <div className="space-y-6" aria-hidden>
          <Skeleton className="h-44 rounded-lg" />
          <PackSheetSkeleton />
        </div>
      ) : !person || records.length === 0 ? (
        <div className="grid place-items-center py-10 text-center">
          <div className="max-w-md space-y-4">
            <div className="flex justify-center">
              <DoelBadge interactive size={112} />
            </div>
            <h2 className="lp-display lp-h3">{t('pack.empty.title', { of: person ? L(person.forms.possessive) : '' })}</h2>
            <p className="text-muted">{t('pack.empty.body')}</p>
            <Button asChild>
              <Link to="/add">
                <Plus aria-hidden />
                {t('shell.addRecord')}
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <Rise i={1}>
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start gap-x-10 gap-y-5">
                <Choice label={t('pack.whose')} value={person.id} onChange={setChosen}>
                  {candidates.map((id) => {
                    const p = byId(id)
                    return p ? (
                      <ChoiceOption key={id} value={id} className="ps-1">
                        <PersonAvatar person={p} size={34} />
                        {L(p.shortName)}
                      </ChoiceOption>
                    ) : null
                  })}
                </Choice>
                <Choice label={t('pack.purposeLabel')} value={purpose} onChange={setPurpose}>
                  {PURPOSES.map((p) => (
                    <ChoiceOption key={p} value={p}>
                      {t(`pack.purpose.${p}`)}
                    </ChoiceOption>
                  ))}
                </Choice>
                <Choice label={t('pack.language')} hint={t('pack.languageHint')} value={packLang} onChange={setPackLang}>
                  <LanguageOptions />
                </Choice>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--lp-line)] pt-5">
                <Button onClick={() => window.print()}>
                  <Printer aria-hidden />
                  {t('pack.print')}
                </Button>
                <Button asChild variant="secondary">
                  <button ref={shareButton} type="button" onClick={() => setShareOpen(true)} aria-haspopup="dialog">
                    <QrCode aria-hidden />
                    {t('pack.share')}
                  </button>
                </Button>
              </div>
            </Card>
          </Rise>

          <Rise i={2}>
            <PackSheet person={person} records={records} purpose={purpose} lang={packLang} now={now} />
          </Rise>

          {/* keyed by person: a link that was stopped for one person says nothing about another's */}
          <ShareSheet key={person.id} open={shareOpen} onOpenChange={setShareOpen} person={person} purpose={purpose} />
        </>
      )}
    </div>
  )
}
