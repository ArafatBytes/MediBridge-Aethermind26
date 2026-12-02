import { create } from 'zustand'

// The demo remembers only whether this tab has entered the app.
const KEY = 'medibridge-demo-access'

function signedInThisTab() {
  try {
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export const useDemoAccess = create<{
  signedIn: boolean
  setSignedIn: (value: boolean) => void
}>((set) => ({
  signedIn: signedInThisTab(),
  setSignedIn: (signedIn) => {
    try {
      if (signedIn) sessionStorage.setItem(KEY, '1')
      else sessionStorage.removeItem(KEY)
    } catch {
      // A tab with blocked storage can still enter and exit the demo in memory.
    }
    set({ signedIn })
  },
}))

/** Only the app shell sets a return address, for links to a particular demo screen. */
export function accountDestination(state: unknown): string {
  const to = state && typeof state === 'object' && 'returnTo' in state ? state.returnTo : null
  if (typeof to !== 'string' || !to.startsWith('/') || to.startsWith('//') || to.includes('\\')) return '/'
  try {
    const url = new URL(to, window.location.origin)
    if (url.origin === window.location.origin && !url.pathname.startsWith('//')) {
      return url.pathname + url.search + url.hash
    }
  } catch {
    // An unusable return address opens the regular Doel homepage.
  }
  return '/'
}
