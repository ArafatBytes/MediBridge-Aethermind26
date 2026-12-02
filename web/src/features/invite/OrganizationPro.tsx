import { ArrowRight, BadgeCheck, ChevronDown, HeartHandshake } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { useLocalized } from '@/i18n/useLocalized'
import { ORG_PRO } from './copy'
import { OrganizationNetwork } from './OrganizationNetwork'
import { organizationGroups, type Organization } from './organizations'
import { activateOrganizationPro } from './rules'
import { updateBook } from './store'

interface OrganizationProProps {
  accountKey: string
  sponsor?: Organization
  ready: boolean
}

export function OrganizationPro({ accountKey, sponsor, ready }: OrganizationProProps) {
  const L = useLocalized()
  const status = useRef<HTMLDivElement>(null)
  const [choice, setChoice] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  const selected = choice ?? sponsor?.id ?? ''
  const canSave = ready && !!selected && selected !== sponsor?.id && !saving

  async function activate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return
    setSaving(true)
    setError(false)
    try {
      await updateBook((book) => activateOrganizationPro(book, accountKey, selected))
      setChoice(null)
      status.current?.focus({ preventScroll: true })
    } catch {
      setError(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="org-pro" id="organization-pro" aria-labelledby="org-pro-title">
      <div className="org-pro-offer">
        <p className="org-pro-question"><HeartHandshake aria-hidden />{L(ORG_PRO.question)}</p>
        <h2 id="org-pro-title" className="lp-display">{L(ORG_PRO.title)}</h2>
        <p className="mt-2 text-muted">{L(ORG_PRO.offer)}</p>
        <form className="org-pro-form" onSubmit={activate}>
          <label htmlFor="org-pro-partner">{L(ORG_PRO.organization)}</label>
          <div className="org-pro-select">
            <select
              id="org-pro-partner"
              value={selected}
              required
              disabled={!ready || saving}
              onChange={(event) => { setChoice(event.target.value); setError(false) }}
            >
              <option value="" disabled>{L(ORG_PRO.choose)}</option>
              {organizationGroups.map(({ kind, label, members }) => (
                <optgroup key={kind} label={L(label)}>
                  {members.map((org) => <option key={org.id} value={org.id}>{L(org)}</option>)}
                </optgroup>
              ))}
            </select>
            <ChevronDown aria-hidden size={18} />
          </div>
          {(!sponsor || selected !== sponsor.id) && (
            <Button type="submit" variant="brand" disabled={!canSave}>
              {L(sponsor ? ORG_PRO.change : ORG_PRO.activate)} <ArrowRight aria-hidden />
            </Button>
          )}
        </form>
        <div ref={status} role="status" tabIndex={-1} className="org-pro-status">
          {sponsor && <><BadgeCheck aria-hidden /> <span>{L(ORG_PRO.active(L(sponsor)))}</span></>}
        </div>
        {error && <p role="alert" className="mt-2 text-danger">{L(ORG_PRO.saveError)}</p>}
      </div>
      <OrganizationNetwork selected={selected} />
    </section>
  )
}
