/**
 * Takes away the loading screen in index.html, on which Doel is drawn from the feet up. It goes only when
 * the first screen is really there: its code has run, its data and fonts have arrived, the 3D Doel is ready,
 * and the drawing is finished.
 */

/** Extras that a slow phone should not have to wait for. */
const PATIENCE_MS = 5000

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

let companionReady = () => {}
const companion = new Promise<void>((resolve) => {
  companionReady = resolve
})

/** The 3D Doel has loaded, or has given up and shows his still portrait. */
export const markCompanionReady = () => companionReady()

const pageLoaded = new Promise<void>((resolve) => {
  if (document.readyState === 'complete') resolve()
  else window.addEventListener('load', () => resolve(), { once: true })
})

let started = false
const listeners = new Set<() => void>()
let finished = !document.getElementById('splash')

/** Runs once the loading screen has gone (at once if it already has). */
export function afterSplash(run: () => void) {
  if (finished) run()
  else listeners.add(run)
  return () => void listeners.delete(run)
}

/** Settles when the drawing is complete. Under reduced motion nothing is drawn, so that is at once. */
const drawn = (splash: HTMLElement) =>
  Promise.allSettled(
    splash
      .getAnimations({ subtree: true })
      .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
      .map((a) => a.finished),
  )

/** Called by the first screen that appears. `isBusy` says whether it is still fetching data. */
export async function firstScreenReady(isBusy: () => boolean) {
  if (started) return
  started = true
  const splash = document.getElementById('splash')
  if (!splash) return
  const quiet = async () => {
    await wait(60) // the screen's own requests start just after it mounts
    while (isBusy()) await wait(60)
  }
  await Promise.all([
    Promise.race([Promise.all([pageLoaded, document.fonts.ready, quiet(), companion]), wait(PATIENCE_MS)]),
    drawn(splash),
  ])
  splash.className = 'done'
  finished = true
  listeners.forEach((run) => run())
  listeners.clear()
  await wait(500)
  splash.remove()
}
