import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { switchPersona } from '@/features/persona/personas'
import { useTour } from '@/features/tour/store'
import { useLocalized } from '@/i18n/useLocalized'
import { useDemoAccess } from './access'
import { ACCOUNT } from './copy'

export function SignOutButton({ className }: { className?: string }) {
  const L = useLocalized()
  function signOut() {
    useTour.getState().end()
    switchPersona('rima')
    useDemoAccess.getState().setSignedIn(false)
    // A fresh document also clears the demo's in-memory records and dose history.
    window.location.replace('/')
  }
  return (
    <Button variant="ghost" size="sm" className={className} onClick={signOut} aria-label={L(ACCOUNT.signOut)}>
      <LogOut aria-hidden /><span>{L(ACCOUNT.signOut)}</span>
    </Button>
  )
}
