import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Heart } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router'
import { useLang } from '@/i18n/useLocalized'
import { useSettings } from '@/state/settings'
import { DirectDoel, RegisterPerch, type DoelCommand, type DoelPose, type DoelProp, type Perch } from './perches'
import type { DoelController } from './scene'
import { markCompanionReady } from '@/state/splash'
import { Doel } from '../Doel'
import './doel.css'

// Sticky bars, the tour and sheets can cover a slot that still intersects the viewport.
function exposed({ element }: Perch) {
  const rect = element.getBoundingClientRect()
  if (!rect.width || !rect.height) return false
  const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2
  if (x < 0 || x >= innerWidth || y < 0 || y >= innerHeight) return false
  // The loading screen covers everything for a moment; his place is under it.
  const top = document.elementsFromPoint(x, y).find((el) => !el.closest('#splash')) ?? null
  return element.contains(top) || !!top?.closest('.doel-dock')
}

function routeCue(path: string): { pose: DoelPose; prop: DoelProp } {
  if (path === '/invite' || path.startsWith('/join/')) return { pose: 'welcome', prop: 'donor' }
  if (path === '/' || path === '/home' || path === '/family') return { pose: 'welcome', prop: 'none' }
  if (path.startsWith('/blood')) return { pose: 'listening', prop: 'donor' }
  if (
    path === '/timeline' ||
    path === '/add' ||
    path === '/bridge-pack' ||
    path.startsWith('/records/') ||
    path.startsWith('/share/')
  ) {
    return { pose: 'listening', prop: 'chart' }
  }
  return { pose: 'idle', prop: 'none' }
}

const words = {
  en: {
    label: 'Wave to Doel, your 3D companion',
    hint: 'Drag to turn Doel. Use left and right arrow keys to rotate, Home to face forward, and Enter to wave.',
    retry: 'Load the 3D companion again',
    waved: 'Doel waves back!',
  },
  bn: {
    label: 'আপনার থ্রিডি সঙ্গী দোয়েলকে হাত নাড়ুন',
    hint: 'টেনে দোয়েলকে ঘোরান। কিবোর্ডে বাঁ ও ডান তির দিয়ে ঘোরান, সামনে ফেরাতে হোম আর হাত নাড়তে এন্টার চাপুন।',
    retry: 'থ্রিডি দোয়েল আবার লোড করুন',
    waved: 'দোয়েলও ডানা নাড়ল!',
  },
}

/** The canvas moves between actual page elements. Its rig, context and viewing angle survive the move. */
export function DoelCompanion({ children, reduced }: { children: ReactNode; reduced: boolean }) {
  const { pathname } = useLocation()
  const appLang = useLang()
  const quiet = useSettings((s) => s.focusMode) || reduced
  const [mount] = useState(() => {
    const element = document.createElement('span')
    element.className = 'doel-mount'
    return element
  })
  const [slots, setSlots] = useState<Perch[]>([])
  const [active, setActive] = useState<Perch>()
  const dock = useRef<HTMLDivElement>(null)
  const viewport = useRef<HTMLSpanElement>(null)
  const controller = useRef<DoelController | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [reply, setReply] = useState<string | null>(null)
  const replyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const register = useCallback((slot: Perch) => {
    setSlots((list) => [...list, slot])
    return () => setSlots((list) => list.filter((item) => item !== slot))
  }, [])

  useLayoutEffect(() => {
    let pending = 0
    const priority = { dialog: 0, tour: 1, page: 2, navigation: 3 }
    const ordered = [...slots].sort((a, b) => priority[a.kind] - priority[b.kind])
    const update = () => {
      pending = 0
      setActive(ordered.find(exposed))
    }
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(update)
    }
    const bounds = new ResizeObserver(schedule)
    const visibility = new IntersectionObserver(schedule, { threshold: [0, 0.5, 1] })
    bounds.observe(document.body)
    for (const slot of slots) {
      bounds.observe(slot.element)
      visibility.observe(slot.element)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true, capture: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(pending)
      bounds.disconnect()
      visibility.disconnect()
      window.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
    }
  }, [slots])

  const subject = active?.kind === 'navigation' || !active ? slots.find((slot) => slot.kind === 'page') : active
  const route = routeCue(pathname)
  const pose = subject?.pose ?? route.pose
  const repeat = subject?.repeat ?? false
  const revision = subject?.revision ?? 0
  const text = words[subject?.language ?? appLang]

  useLayoutEffect(() => {
    const target = active?.element ?? dock.current
    if (!target || mount.parentElement === target) return
    const focused = document.activeElement
    target.appendChild(mount)
    if (focused instanceof HTMLElement && mount.contains(focused)) focused.focus({ preventScroll: true })
  }, [active?.element, mount])

  useEffect(() => {
    const abort = new AbortController()
    const host = viewport.current!
    import('./scene')
      .then(({ mountDoel }) => {
        abort.signal.throwIfAborted()
        return mountDoel(host, abort.signal)
      })
      .then((engine) => {
        if (abort.signal.aborted) return
        controller.current = engine
        setStatus('ready')
      })
      .catch(() => {
        if (!abort.signal.aborted) setStatus('error')
      })
    return () => {
      abort.abort()
      controller.current = null
    }
  }, [attempt])

  useEffect(() => {
    controller.current?.configure(pose, route.prop, quiet, repeat)
  }, [status, pose, route.prop, quiet, repeat, revision, pathname])

  useEffect(() => {
    controller.current?.front()
  }, [pathname])
  useEffect(() => () => clearTimeout(replyTimer.current), [])
  useEffect(() => {
    if (status !== 'loading') markCompanionReady()
  }, [status])

  const direct = useCallback(
    (command: DoelCommand) => {
      const actor = controller.current
      if (!actor) {
        if (status === 'error') {
          setStatus('loading')
          setAttempt((n) => n + 1)
        }
        return
      }
      if (command === 'wave') {
        actor.wave()
        setReply(pathname)
        clearTimeout(replyTimer.current)
        replyTimer.current = setTimeout(() => setReply(null), 2300)
      } else if (command === 'front') {
        actor.front()
      } else {
        actor.turn(command === 'left' ? -Math.PI / 6 : Math.PI / 6)
      }
    },
    [status, pathname],
  )
  const drag = useRef<{ id: number; start: number; last: number; turned: boolean } | null>(null)
  const suppressClick = useRef(false)

  return (
    <RegisterPerch.Provider value={register}>
      <DirectDoel.Provider value={direct}>
        {children}
        <div ref={dock} className="doel-dock" hidden={!!active} />
        {createPortal(
          <>
            <button
              type="button"
              className="doel-handle"
              data-ready={status}
              data-pose={pose}
              lang={subject?.language ?? appLang}
              aria-label={status === 'error' ? text.retry : text.label}
              aria-describedby="doel-gesture-hint"
              title={status === 'error' ? text.retry : text.hint}
              onPointerDown={(e) => {
                if (!e.isPrimary || e.button !== 0) return
                drag.current = { id: e.pointerId, start: e.clientX, last: e.clientX, turned: false }
                suppressClick.current = false
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const held = drag.current
                if (held?.id === e.pointerId) {
                  if (Math.abs(e.clientX - held.start) > 4) held.turned = true
                  if (held.turned) {
                    controller.current?.turn(((e.clientX - held.last) * Math.PI * 2) / Math.max(90, rect.width))
                    held.last = e.clientX
                  }
                } else if (e.pointerType !== 'touch') {
                  controller.current?.look(
                    (2 * (e.clientX - rect.left)) / rect.width - 1,
                    1 - (2 * (e.clientY - rect.top)) / rect.height,
                  )
                }
              }}
              onPointerUp={(e) => {
                if (drag.current?.id === e.pointerId) {
                  suppressClick.current = drag.current.turned
                  drag.current = null
                }
              }}
              onLostPointerCapture={() => {
                drag.current = null
              }}
              onPointerLeave={() => controller.current?.look(0, 0)}
              onClick={(e) => {
                if (!suppressClick.current || e.detail === 0) direct('wave')
                suppressClick.current = false
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home') {
                  e.preventDefault()
                  direct(e.key === 'Home' ? 'front' : e.key === 'ArrowLeft' ? 'left' : 'right')
                }
              }}
            >
              {status !== 'ready' && <Doel pose={pose} size={160} className="doel-loading" />}
              <span ref={viewport} className="doel-viewport" aria-hidden="true" />
              {reply === pathname && (
                <span className="doel-heart" aria-hidden>
                  <Heart />
                </span>
              )}
            </button>
            <span className="sr-only" id="doel-gesture-hint">
              {text.hint}
            </span>
            <span className="sr-only" role="status">
              {reply === pathname ? text.waved : ''}
            </span>
          </>,
          mount,
        )}
      </DirectDoel.Provider>
    </RegisterPerch.Provider>
  )
}
