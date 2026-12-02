import { CalendarDays, Check, Gift, Link2, Mail, MailPlus, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Sheet } from '@/components/ui/Sheet'
import { useDemoAccess } from '@/features/account/access'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { formatDate, formatNumber } from '@/lib/format'
import { INVITE } from './copy'
import { InviteHero } from './InviteHero'
import { joinPath } from './links'
import { OrganizationPro } from './OrganizationPro'
import { findOrganization } from './organizations'
import {
  applyConfirmation,
  INVITE_ZONE,
  issueInvite,
  MONTHLY_INVITES,
  monthOf,
  nextInviteMonth,
  proUntil,
  type RewardResult,
} from './rules'
import { ShareLink } from './ShareLink'
import { refreshBook, updateBook, useInviteBook } from './store'

export function InvitePage() {
  const L = useLocalized()
  const lang = useLang()
  const { book, failed } = useInviteBook()
  const key = useDemoAccess((s) => s.accountKey)
  const now = useNow().getTime()
  const [params] = useSearchParams()
  const receipt = params.get('confirm')
  const [result, setResult] = useState<{ receipt: string; status: RewardResult } | null>(null)
  const [sharing, setSharing] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const member = book?.members[key]
  const sponsor = findOrganization(member?.organizationId)
  const owner = member?.id
  const invites = book?.invitations.filter((i) => i.owner === owner) ?? []
  const used = invites.filter((i) => monthOf(i.createdAt) === monthOf(now)).length
  const left = MONTHLY_INVITES - used
  const until = proUntil(invites, owner)
  const rewardStatus = sponsor ? INVITE.referralThrough : until > now ? INVITE.active : INVITE.ended
  const num = (n: number) => formatNumber(n, lang)
  const date = (value: Date | number, withTime = false) =>
    formatDate(new Date(value), lang, {
      timeZone: INVITE_ZONE,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...(withTime ? ({ hour: '2-digit', minute: '2-digit', timeZoneName: 'short' } as const) : {}),
    })
  async function submit(action: 'create' | 'claim') {
    if (busy || (action === 'claim' && !receipt)) return
    setBusy(true)
    setError(false)
    try {
      if (action === 'claim' && receipt) {
        const status = await updateBook((b) => applyConfirmation(b, key, receipt, Date.now()))
        setResult({ receipt, status })
      } else {
        setSharing(await updateBook((b) => issueInvite(b, key, Date.now())))
      }
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="space-y-5">
      <InviteHero title={L(INVITE.title)} message={L(INVITE.story)} />
      {member?.registeredVia && (
        <Link
          to={joinPath(member.registeredVia)}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-strong underline underline-offset-4"
        >
          <Mail aria-hidden size={18} />
          {L(INVITE.revisit)}
        </Link>
      )}
      {receipt && (
        <Card className="space-y-2 p-5">
          <h2 className="text-lg font-semibold">{L(INVITE.claimTitle)}</h2>
          {result?.receipt === receipt ? (
            <p role="status">
              {L(
                result.status === 'credited'
                  ? INVITE.earned
                  : result.status === 'already'
                    ? INVITE.already
                    : INVITE.declined,
              )}
            </p>
          ) : (
            <Button disabled={busy || !book} onClick={() => void submit('claim')}>
              {L(INVITE.claim)}
            </Button>
          )}
        </Card>
      )}
      {(failed || error) && (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-danger">
          {L(INVITE.error)}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setError(false)
              void refreshBook()
            }}
          >
            {L(INVITE.retry)}
          </Button>
        </div>
      )}
      <div className="invite-panels">
        <Card className="invite-panel">
          <h2 className="invite-heading">
            <MailPlus aria-hidden />
            {L(INVITE.month)}
          </h2>
          <p role="status" className="mt-3 text-xl font-semibold tabular">
            {book ? L(INVITE.left(num(left), num(MONTHLY_INVITES))) : '…'}
          </p>
          <div className="invite-stamps" aria-hidden>
            {Array.from({ length: MONTHLY_INVITES }, (_, i) => (
              <span key={i} data-used={i < used}>
                {i < used ? <Check /> : <Mail />}
              </span>
            ))}
          </div>
          <p className="text-sm text-muted">{L(INVITE.reuse)}</p>
          <Button className="mt-4" disabled={busy || !book || left <= 0} onClick={() => void submit('create')}>
            <Link2 aria-hidden />
            {L(left <= 0 ? INVITE.full : INVITE.issue)}
          </Button>
          <p className="mt-3 flex items-start gap-2 text-sm text-muted">
            <CalendarDays aria-hidden size={16} className="mt-1 shrink-0" />
            {L(INVITE.renew(date(nextInviteMonth(now))))}
          </p>
        </Card>
        <Card className="invite-panel invite-plan">
          <h2 className="invite-heading">
            <Gift aria-hidden />
            {L(sponsor ? INVITE.referralReward : INVITE.reward)}
          </h2>
          <p className="lp-display mt-3 text-[2rem]">{L(INVITE.sevenDays)}</p>
          <p className="mt-3 text-muted">{L(INVITE.criteria)}</p>
          {until > 0 && (
            <p role="status" className="mt-4 font-semibold text-brand-strong">
              {L(rewardStatus(date(until, true)))}
            </p>
          )}
        </Card>
      </div>
      <OrganizationPro key={key} accountKey={key} sponsor={sponsor} ready={!!book && !failed} />
      <Card className="invite-panel">
        <h2 className="invite-heading">
          <Link2 aria-hidden />
          {L(INVITE.list)}
        </h2>
        {book && !invites.length && <p className="mt-2 text-muted">{L(INVITE.none)}</p>}
        <ul className="mt-2 divide-y divide-line">
          {invites
            .slice()
            .reverse()
            .map((invite, i) => {
              const registered = Object.values(book!.members).some((member) => member.registeredVia === invite.code)
              return (
                <li key={invite.code} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold">{L(INVITE.item(num(invites.length - i)))}</h3>
                    <p className="text-sm text-muted">
                      {date(invite.createdAt)} ·{' '}
                      {L(invite.claimedBy ? INVITE.earned : registered ? INVITE.opting : INVITE.ready)}
                    </p>
                  </div>
                  {!invite.claimedBy && (
                    <Button size="sm" variant="secondary" onClick={() => setSharing(invite.code)}>
                      <Share2 aria-hidden />
                      {L(INVITE.shareInvite)}
                    </Button>
                  )}
                </li>
              )
            })}
        </ul>
      </Card>
      <Sheet
        open={!!sharing}
        onOpenChange={(open) => {
          if (!open) setSharing(null)
        }}
        title={L(INVITE.shareInvite)}
        description={L(INVITE.sharePrompt)}
      >
        {sharing && <ShareLink key={sharing} path={joinPath(sharing)} />}
      </Sheet>
    </div>
  )
}
