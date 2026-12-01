/**
 * A Stop button takes itself away when pressed. Focus then moves to the first of these places that is still on
 * screen, so it never falls back to the top of the page (WCAG 2.4.3). It moves only if the button had focus, so a
 * tap or a click leaves focus alone.
 */
export function refocus(from: Element, ...targets: (HTMLElement | null | undefined)[]) {
  if (document.activeElement !== from) return
  const target = targets.find(
    (el) => el && el !== from && el.isConnected && (el.checkVisibility?.({ visibilityProperty: true }) ?? true),
  )
  // A control scrolls into view; the screen itself is taller than the window and must not jump to its top.
  target?.focus({ preventScroll: target.id === 'main' })
}
