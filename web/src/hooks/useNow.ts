import { useSyncExternalStore } from 'react'

// One shared minute ticker for every component that shows "now".
let current = new Date()
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!timer) {
    timer = setInterval(() => {
      current = new Date()
      listeners.forEach((l) => l())
    }, 30_000)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && timer) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

/** The current time, refreshed every 30 seconds. */
export function useNow(): Date {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current,
  )
}
