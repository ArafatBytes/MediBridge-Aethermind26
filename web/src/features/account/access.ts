import { create } from 'zustand'

// Old tabs have a plain "1". New email sessions store an anonymous local lookup key.
const KEY = 'medibridge-demo-access'

function signedInThisTab() {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

const saved = signedInThisTab()
export const useDemoAccess = create<{
  signedIn: boolean
  accountKey: string
  setSignedIn: (value: boolean, key?: string) => void
}>((set) => ({
  signedIn: saved === '1' || /^[a-f0-9]{64}$/.test(saved ?? ''),
  accountKey: saved && saved !== '1' ? saved : 'google',
  setSignedIn: (signedIn, accountKey = 'google') => {
    try {
      if (signedIn) sessionStorage.setItem(KEY, accountKey === 'google' ? '1' : accountKey)
      else sessionStorage.removeItem(KEY)
    } catch {
      // A tab with blocked storage can still enter and exit the demo in memory.
    }
    set({ signedIn, accountKey })
  },
}))

/** Only the app shell sets a return address, for links to a particular demo screen. Otherwise the app opens at Home. */
export function accountDestination(state: unknown): string {
  const to = state && typeof state === 'object' && 'returnTo' in state ? state.returnTo : null
  if (typeof to !== 'string' || !to.startsWith('/') || to.startsWith('//') || to.includes('\\')) return '/home'
  try {
    const url = new URL(to, window.location.origin)
    if (url.origin === window.location.origin && !url.pathname.startsWith('//')) {
      return url.pathname + url.search + url.hash
    }
  } catch {
    // An unusable return address opens the app's Home.
  }
  return '/home'
}
