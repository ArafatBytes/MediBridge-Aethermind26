import { ArrowRight, Check, HeartHandshake } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { LangToggle, Wordmark } from '@/components/brand/HeaderBrand'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useDemoAccess } from '@/features/account/access'
import { useLocalized } from '@/i18n/useLocalized'
import { INVITE } from './copy'
import { InviteHero } from './InviteHero'
import { confirmation, senderOf, signUpPath, validCode } from './links'
import { joinNetwork } from './rules'
import { ShareLink } from './ShareLink'
import { refreshBook, updateBook, useInviteBook } from './store'

export function JoinPage() {
  const { code = '' } = useParams()
  // A second invitation opened in the same tab asks for its own consent.
  return <JoinInvitation key={code} code={code} />
}

function JoinInvitation({ code }: { code: string }) {
  const L = useLocalized()
  const { signedIn, accountKey } = useDemoAccess()
  const { book, failed } = useInviteBook()
  const [checked, setChecked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<'declined' | 'error' | null>(null)
  const member = signedIn ? book?.members[accountKey] : undefined
  const invite = book?.invitations.find((i) => i.code === code)
  const sender = senderOf(code)
  const invalid = !validCode(code) || (!invite && book && Object.values(book.members).some((m) => m.id === sender))
  const used = invite?.claimedBy && invite.claimedBy !== member?.referralTag
  const joined = member?.joinedAt !== undefined && member.registeredVia === code
  const unavailable = invalid
    ? INVITE.invalid
    : used
      ? INVITE.used
      : member?.id === sender
        ? INVITE.own
        : signedIn && member?.registeredVia !== code
          ? INVITE.existing
          : null
  async function join() {
    if (!checked || busy) return
    setBusy(true)
    setNotice(null)
    try {
      const result = await updateBook((b) => joinNetwork(b, accountKey, code, Date.now()))
      if (result === 'ineligible') setNotice('declined')
    } catch {
      setNotice('error')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="lp min-h-dvh px-4 pb-12 sm:px-6">
      <header className="mx-auto flex max-w-4xl items-center justify-between border-b border-line py-3">
        <Wordmark />
        <LangToggle />
      </header>
      <main className="mx-auto mt-6 max-w-4xl space-y-5 sm:mt-10">
        <InviteHero
          title={L(joined ? INVITE.joined : INVITE.joinTitle)}
          message={L(joined ? INVITE.thanks : INVITE.joinIntro)}
          happy={joined}
        />
        <Card className="invite-panel">
          {failed || !book ? (
            <p role="status">{failed ? <Button onClick={() => void refreshBook()}>{L(INVITE.retry)}</Button> : '…'}</p>
          ) : unavailable ? (
            <>
              <p>{L(unavailable)}</p>
              <Button asChild variant="secondary" className="mt-4">
                <Link to={signedIn ? '/invite' : '/'}>{L(signedIn ? INVITE.manage : INVITE.home)}</Link>
              </Button>
            </>
          ) : !signedIn ? (
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild>
                <Link to={signUpPath(code)}>
                  {L(INVITE.register)}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Link
                to={'/login?invite=' + code}
                className="font-semibold text-brand-strong underline underline-offset-4"
              >
                {L(INVITE.resume)}
              </Link>
            </div>
          ) : joined ? (
            <>
              <p role="status" className="flex items-start gap-2">
                <Check aria-hidden className="mt-1 size-5 shrink-0 text-brand" />
                {L(invite ? INVITE.localCredit : INVITE.returnHelp)}
              </p>
              {!invite && member?.referralTag && (
                <div className="mt-3">
                  <ShareLink receipt path={'/invite?confirm=' + confirmation(code, member.referralTag)} />
                </div>
              )}
              <Button asChild variant="secondary" className="mt-4">
                <Link to="/">
                  {L(INVITE.home)}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void join()
              }}
            >
              <fieldset>
                <legend className="text-lg font-semibold">{L(INVITE.choose)}</legend>
                <label className="my-3 flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 size-5 shrink-0 accent-brand"
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked)}
                  />
                  {L(INVITE.consent)}
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" disabled={!checked || busy}>
                    <HeartHandshake aria-hidden />
                    {L(INVITE.join)}
                  </Button>
                  <Button asChild variant="ghost">
                    <Link to="/">{L(INVITE.later)}</Link>
                  </Button>
                </div>
              </fieldset>
              {notice && (
                <p role="alert" className="mt-2 text-danger">
                  {L(INVITE[notice])}
                </p>
              )}
            </form>
          )}
        </Card>
      </main>
    </div>
  )
}
