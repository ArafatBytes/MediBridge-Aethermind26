import { useQueryClient } from '@tanstack/react-query'
import { Suspense, useEffect, useState, type ComponentType } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { firstScreenReady } from '@/state/splash'
import type { LazyPage } from './lazyPage'
import { ScreenSkeleton, type ScreenShape } from './ScreenSkeleton'

/** Long enough for the outline to register as "the next screen is here", short enough not to be a wait. */
const OUTLINE_MS = 280

/** Fades the real screen in, and tells the loading screen on a first visit that there is something to show. */
function Arrived({ page: Page }: { page: ComponentType }) {
  const client = useQueryClient()
  useEffect(() => {
    void firstScreenReady(() => client.isFetching() > 0)
  }, [client])
  return (
    <div className="mb-arrive">
      <Page />
    </div>
  )
}

function Arrival({ page, shape }: ScreenProps) {
  // Back and forward show the screen at once, so the browser can put the scroll position back.
  const instant = useNavigationType() === 'POP'
  const [outline, setOutline] = useState(!instant)
  useEffect(() => {
    page.load().catch(() => {}) // a failure shows up where the page is drawn
  }, [page])
  useEffect(() => {
    if (!outline) return
    const timer = setTimeout(() => setOutline(false), OUTLINE_MS)
    return () => clearTimeout(timer)
  }, [outline])
  if (outline) return <ScreenSkeleton shape={shape} />
  return (
    <Suspense fallback={<ScreenSkeleton shape={shape} />}>
      <Arrived page={page.Page} />
    </Suspense>
  )
}

interface ScreenProps {
  page: LazyPage
  shape: ScreenShape
}

/**
 * One screen of the app. A tap answers at once with the outline of the screen being opened, and the real
 * one fades in over it, as in an installed app. The old screen never sits there while the next one loads.
 */
export function Screen(props: ScreenProps) {
  const { pathname } = useLocation()
  // A new address is a new arrival, even between two records that use the same screen.
  return <Arrival key={pathname} {...props} />
}
