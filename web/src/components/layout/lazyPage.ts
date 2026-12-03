import { lazy, type ComponentType } from 'react'
import { afterSplash } from '@/state/splash'

export interface LazyPage {
  Page: ComponentType
  load: () => Promise<unknown>
}

const all: LazyPage['load'][] = []

/** Every screen is its own chunk, so phones on weak connections only wait for what they open (plan §5.9). */
export function lazyPage(load: () => Promise<ComponentType>): LazyPage {
  all.push(load)
  return { Page: lazy(() => load().then((page) => ({ default: page }))), load }
}

/** Once the first screen is up, the others are fetched quietly, one by one, so a tap opens them at once. */
export function fetchScreensWhenIdle() {
  const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
  if (saving) return () => {}
  const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 400))
  let stopped = false
  const queue = [...all]
  const next = () => {
    const load = queue.shift()
    if (load && !stopped) void load().catch(() => {}).then(() => idle(next))
  }
  const cancel = afterSplash(() => idle(next))
  return () => {
    stopped = true
    cancel()
  }
}
