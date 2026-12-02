import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/Button'
import { useLocalized } from '@/i18n/useLocalized'
import { ACCOUNT, type AccountMode } from './copy'

type Field = 'name' | 'email' | 'nid' | 'password'
type Errors = Partial<Record<Field, keyof typeof ACCOUNT>>
const missing = { name: 'missingName', email: 'missingEmail', nid: 'missingNid', password: 'missingPassword' } as const
const fieldsByMode: Record<Exclude<AccountMode, 'welcome'>, Field[]> = {
  register: ['name', 'email', 'nid', 'password'],
  login: ['email', 'password'],
  reset: ['email'],
}
const googleFields: Field[] = ['nid']

function validNid(value: string) {
  const digits = value.replace(/\s/g, '')
  return [10, 13, 17].includes(digits.length) && /^[0-9০-৯]+$/u.test(digits)
}

interface FormProps {
  mode: Exclude<AccountMode, 'welcome'>
  onSuccess: (email?: string) => void
  busy: boolean
  googleOnly: boolean
}

export function AccountForm({ mode, onSuccess, busy, googleOnly }: FormProps) {
  const L = useLocalized()
  const { state, search } = useLocation()
  const [visible, setVisible] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const register = mode === 'register'
  const reset = mode === 'reset'
  const fields = googleOnly ? googleFields : fieldsByMode[mode]
  const placeholders: Partial<Record<Field, string>> = {
    name: L(ACCOUNT.nameExample),
    email: 'rima@example.com',
    nid: L(ACCOUNT.nidExample),
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    const google = register && (googleOnly || (submitter instanceof HTMLButtonElement && submitter.value === 'google'))
    const next: Errors = {}
    let firstInvalid: HTMLInputElement | undefined
    for (const field of google ? googleFields : fields) {
      const input = event.currentTarget.elements.namedItem(field) as HTMLInputElement
      if (!input.value.trim()) {
        next[field] = missing[field]
      } else if (field === 'email' && input.validity.typeMismatch) {
        next[field] = 'invalidEmail'
      } else if (field === 'nid' && !validNid(input.value)) {
        next.nid = 'invalidNid'
      } else if (field === 'password' && register && input.value.length < 8) {
        next[field] = 'shortPassword'
      }
      if (next[field]) firstInvalid ??= input
    }
    setErrors(next)
    if (firstInvalid) firstInvalid.focus()
    else onSuccess(google ? undefined : (event.currentTarget.elements.namedItem('email') as HTMLInputElement).value)
  }

  return (
    <form id="account-form" noValidate onSubmit={submit} className="account-form" aria-labelledby="account-title">
      {fields.map((field) => {
        const error = errors[field]
        const password = field === 'password'
        const hint = field === 'nid' ? ACCOUNT.nidHint : password && register ? ACCOUNT.passwordHint : undefined
        const id = 'account-' + field
        return (
          <div key={field} className="account-field">
            <div className="account-label-row">
              <label htmlFor={id}>{L(ACCOUNT[field])}</label>
              {password && !register && <Link to={'/forgot-password' + search} state={state}>{L(ACCOUNT.forgot)}</Link>}
            </div>
            <div className="account-input-wrap">
              <input
                id={id}
                name={field}
                type={password ? (visible ? 'text' : 'password') : field === 'email' ? 'email' : 'text'}
                autoComplete={field === 'nid' ? 'off' : password ? (register ? 'new-password' : 'current-password') : field}
                inputMode={field === 'nid' ? 'numeric' : undefined}
                spellCheck={field === 'nid' ? false : undefined}
                placeholder={placeholders[field]}
                required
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
        {L(register ? ACCOUNT.create : reset ? ACCOUNT.resetAction : ACCOUNT.signIn)}
        <ArrowRight aria-hidden />
      </Button>
    </form>
  )
}
