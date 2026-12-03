import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/Button'
import { useLocalized } from '@/i18n/useLocalized'
import { ACCOUNT, type AccountMode } from './copy'

type Field = 'name' | 'email' | 'password'
type Errors = Partial<Record<Field, keyof typeof ACCOUNT>>
const missing = { name: 'missingName', email: 'missingEmail', password: 'missingPassword' } as const
const fieldsByMode: Record<AccountMode, Field[]> = {
  register: ['name', 'email', 'password'],
  login: ['email', 'password'],
  reset: ['email'],
}

interface FormProps {
  mode: AccountMode
  onSuccess: (email?: string) => void
  busy: boolean
}

export function AccountForm({ mode, onSuccess, busy }: FormProps) {
  const L = useLocalized()
  const { state, search } = useLocation()
  const [visible, setVisible] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const register = mode === 'register'
  const reset = mode === 'reset'
  const demo = mode === 'login'
  const fields = fieldsByMode[mode]
  const placeholders: Partial<Record<Field, string>> = {
    name: L(ACCOUNT.nameExample),
    email: 'rima@example.com',
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (demo) {
      // Nothing typed here can stand between a visitor and the demo. An email only picks which demo account opens.
      const email = (event.currentTarget.elements.namedItem('email') as HTMLInputElement).value.trim()
      onSuccess(email || undefined)
      return
    }
    const next: Errors = {}
    let firstInvalid: HTMLInputElement | undefined
    for (const field of fields) {
      const input = event.currentTarget.elements.namedItem(field) as HTMLInputElement
      if (!input.value.trim()) {
        next[field] = missing[field]
      } else if (field === 'email' && input.validity.typeMismatch) {
        next[field] = 'invalidEmail'
      } else if (field === 'password' && register && input.value.length < 8) {
        next[field] = 'shortPassword'
      }
      if (next[field]) firstInvalid ??= input
    }
    setErrors(next)
    if (firstInvalid) firstInvalid.focus()
    else onSuccess((event.currentTarget.elements.namedItem('email') as HTMLInputElement).value)
  }

  return (
    <form id="account-form" noValidate onSubmit={submit} className="account-form" aria-labelledby="account-title">
      {fields.map((field) => {
        const error = errors[field]
        const password = field === 'password'
        const hint = password && register ? ACCOUNT.passwordHint : undefined
        const id = 'account-' + field
        return (
          <div key={field} className="account-field">
            <div className="account-label-row">
              <label htmlFor={id}>
                {L(ACCOUNT[field])}
                {demo && <span className="font-normal text-muted"> {L(ACCOUNT.optional)}</span>}
              </label>
              {password && !register && <Link to={'/forgot-password' + search} state={state}>{L(ACCOUNT.forgot)}</Link>}
            </div>
            <div className="account-input-wrap">
              <input
                id={id}
                name={field}
                type={password ? (visible ? 'text' : 'password') : field === 'email' ? 'email' : 'text'}
                autoComplete={password ? (register ? 'new-password' : 'current-password') : field}
                placeholder={placeholders[field]}
                required={!demo}
                minLength={password && register ? 8 : undefined}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? id + '-error' : hint ? id + '-hint' : undefined}
                onChange={() => { if (error) setErrors((current) => ({ ...current, [field]: undefined })) }}
              />
              {password && (
                <button
                  type="button"
                  className="account-reveal"
                  aria-controls={id}
                  aria-label={L(visible ? ACCOUNT.hide : ACCOUNT.show)}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                </button>
              )}
            </div>
            {error ? <p role="alert" id={id + '-error'} className="account-error">{L(ACCOUNT[error])}</p>
              : hint && <p id={id + '-hint'} className="account-hint">{L(hint)}</p>}
          </div>
        )
      })}
      <Button type="submit" size="lg" className="account-submit" disabled={busy}>
        {L(register ? ACCOUNT.create : reset ? ACCOUNT.resetAction : ACCOUNT.demoLogin)}
        <ArrowRight aria-hidden />
      </Button>
    </form>
  )
}
