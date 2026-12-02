import { ArrowLeft, ArrowRight, Check, FlaskConical, Hand, HeartPulse, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router'
import googleMark from '@/assets/google-g.png'
import { DoelPerch } from '@/components/brand/Doel'
import { Button } from '@/components/ui/Button'
import { LangToggle, Wordmark } from '@/components/brand/HeaderBrand'
import { useLocalized } from '@/i18n/useLocalized'
import { joinPath, referralFrom } from '@/features/invite/links'
import { registerMember } from '@/features/invite/rules'
import { existingAccountKey, updateBook } from '@/features/invite/store'
import { useDemoAccess } from './access'
import { AccountForm } from './AccountForm'
import { ACCOUNT, type AccountMode } from './copy'
import './account.css'

function FamilyFolder({ welcome }: { welcome: boolean }) {
  const L = useLocalized()
  return (
    <figure className="account-figure">
      <div className="account-scene">
        <div className="account-halo" aria-hidden />
        <div className="account-folder" aria-hidden>
          <div className="account-folder-back" />
          <div className="account-divider" />
          <div className="account-paper">
            <HeartPulse />
            <span>{L(ACCOUNT.record)}</span>
            <i /><i /><i />
          </div>
          <div className="account-pocket">
            <span><Plus strokeWidth={3} />{L(ACCOUNT.folder)}</span>
          </div>
        </div>
        <DoelPerch pose={welcome ? 'welcome' : 'listening'} size={380} className="account-bird" />
      </div>
      <figcaption className="account-caption">
        <Hand aria-hidden />
        <span><strong>{L(ACCOUNT.meet)}</strong> {L(ACCOUNT.wave)}</span>
      </figcaption>
    </figure>
  )
}

export default function AccountPage({ mode }: { mode: AccountMode }) {
  const { t } = useTranslation()
  const L = useLocalized()
  const { state, search } = useLocation()
  const navigate = useNavigate()
  const referral = referralFrom(search)
  const inviteSearch = referral ? '?invite=' + referral : ''
  const provider = new URLSearchParams(search).get('provider')
  const setSignedIn = useDemoAccess((s) => s.setSignedIn)
  const [resetDone, setResetDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [entryFailed, setEntryFailed] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const welcome = mode === 'welcome'
  const reset = mode === 'reset'
  const register = mode === 'register'
  const googleOnly = register && provider === 'google'
  const title = welcome ? ACCOUNT.welcomeTitle : register ? ACCOUNT.registerTitle
    : reset ? (resetDone ? ACCOUNT.resetDone : ACCOUNT.resetTitle) : ACCOUNT.loginTitle
  const registrationBody = googleOnly ? ACCOUNT.newGoogleBody : provider === 'email' ? ACCOUNT.newEmailBody : ACCOUNT.registerBody
  const description = welcome ? ACCOUNT.welcomeBody : register ? registrationBody
    : reset ? (resetDone ? ACCOUNT.resetDoneBody : ACCOUNT.resetBody) : ACCOUNT.loginBody
  const pageTitle = welcome ? L(title) + ' ' + L(ACCOUNT.welcomeEm) : L(title)

  useEffect(() => {
    const original = document.title
    document.title = pageTitle + ' · MediBridge'
    return () => { document.title = original }
  }, [pageTitle])

  useEffect(() => {
    if (!welcome) heading.current?.focus({ preventScroll: true })
  }, [welcome, resetDone])

  async function enterDemo(email?: string) {
    if (busy) return
    setBusy(true)
    setEntryFailed(false)
    try {
      const key = register
        ? await updateBook((book) => registerMember(book, email, referral))
        : existingAccountKey(email)
      if (!key) {
        const query = new URLSearchParams(inviteSearch)
        query.set('provider', email ? 'email' : 'google')
        await navigate({ pathname: '/register', search: query.toString() }, { state })
        return
      }
      window.scrollTo({ top: 0, behavior: 'instant' })
      setSignedIn(true, key)
    } catch {
      setBusy(false)
      setEntryFailed(true)
    }
  }

  return (
    <div className={'lp account-page' + (welcome ? ' account-welcome' : '')}>
      <a href="#main" className="account-skip">{t('shell.skip')}</a>
      <header className="account-mast">
        <Wordmark />
        <LangToggle className="shrink-0" />
      </header>
      <main id="main" className="account-main" tabIndex={-1}>
        <section className="account-content" aria-labelledby="account-title">
          {!welcome && (
            <Link className="account-back" to={reset ? '/login' + inviteSearch : referral ? joinPath(referral) : '/'} state={state}>
              <ArrowLeft aria-hidden /> {L(reset ? ACCOUNT.backToLogin : ACCOUNT.back)}
            </Link>
          )}
          {resetDone && <span className="account-confirm" aria-hidden><Check /></span>}
          <h1 id="account-title" ref={heading} tabIndex={-1} className="lp-display account-title">
            {L(title)}{welcome && <> <em>{L(ACCOUNT.welcomeEm)}</em></>}
          </h1>
          <p className="account-lead">{L(description)}</p>
          {referral && register && <p className="mt-2 text-sm text-brand-strong">{L(ACCOUNT.referred)}</p>}
          <div className="account-actions">
            {welcome ? (
              <div className="account-choices">
                <Button asChild size="lg"><Link to="/register" state={state}>{L(ACCOUNT.create)}<ArrowRight aria-hidden /></Link></Button>
                <Button asChild size="lg" variant="secondary"><Link to="/login" state={state}>{L(ACCOUNT.signIn)}</Link></Button>
              </div>
            ) : resetDone ? (
              <Button asChild size="lg"><Link to={'/login' + inviteSearch} state={state}>{L(ACCOUNT.backToLogin)}<ArrowRight aria-hidden /></Link></Button>
            ) : (
              <AccountForm mode={mode} busy={busy} googleOnly={googleOnly} onSuccess={reset ? () => setResetDone(true) : enterDemo} />
            )}
            {!reset && !googleOnly && (
              <>
                <div className="account-or"><span>{L(ACCOUNT.or)}</span></div>
                <button
                  type={register ? 'submit' : 'button'}
                  form={register ? 'account-form' : undefined}
                  value="google"
                  className="account-google"
                  aria-describedby="account-demo"
                  disabled={busy}
                  onClick={register ? undefined : () => void enterDemo()}
                >
                  <img src={googleMark} width="20" height="20" alt="" />
                  {L(ACCOUNT.google)}
                </button>
              </>
            )}
            {googleOnly && <p className="account-switch"><Link to={'/register' + inviteSearch} state={state}>{L(ACCOUNT.useEmail)}</Link></p>}
            {!welcome && !reset && (
              <p className="account-switch">
                {L(register ? ACCOUNT.hasAccount : ACCOUNT.newHere)}{' '}
                <Link to={(register ? '/login' : '/register') + inviteSearch} state={state}>{L(register ? ACCOUNT.signIn : ACCOUNT.create)}</Link>
              </p>
            )}
            {entryFailed && <p role="alert" className="account-error">{L(ACCOUNT.tryAgain)}</p>}
            {!resetDone && (
              <p id="account-demo" className="account-note">
                <FlaskConical aria-hidden />{L(reset ? ACCOUNT.sampleDetails : ACCOUNT.demo)}
              </p>
            )}
          </div>
        </section>
        <FamilyFolder welcome={welcome} />
      </main>
    </div>
  )
}
