import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig, useReducedMotionConfig } from 'motion/react'
import { Suspense, useEffect } from 'react'
import { createBrowserRouter, Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { DoelCompanion } from '@/components/brand/doel/DoelCompanion'
import { lazyPage, fetchScreensWhenIdle } from '@/components/layout/lazyPage'
import { Screen } from '@/components/layout/Screen'
import { ShellSkeleton } from '@/components/layout/ScreenSkeleton'
import { accountDestination, useDemoAccess } from '@/features/account/access'
import type { AccountMode } from '@/features/account/copy'
import { joinPath, referralFrom } from '@/features/invite/links'
import { NotFound } from '@/features/system/NotFound'
import { useApplySettings } from '@/state/useApplySettings'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
})

const page = {
  landing: lazyPage(() => import('@/features/landing/LandingPage').then((m) => m.LandingPage)),
  login: accountPage('login'),
  register: accountPage('register'),
  reset: accountPage('reset'),
  join: lazyPage(() => import('@/features/invite/JoinPage').then((m) => m.JoinPage)),
  design: lazyPage(() => import('@/features/design/DesignPage').then((m) => m.DesignPage)),
  shell: lazyPage(() => import('@/components/layout/AppShell').then((m) => m.AppShell)),
  home: lazyPage(() => import('@/features/home/HomePage').then((m) => m.HomePage)),
  timeline: lazyPage(() => import('@/features/timeline/TimelinePage').then((m) => m.TimelinePage)),
  record: lazyPage(() => import('@/features/records/RecordPage').then((m) => m.RecordPage)),
  explain: lazyPage(() => import('@/features/explain/ExplainPage').then((m) => m.ExplainPage)),
  family: lazyPage(() => import('@/features/family/FamilyPage').then((m) => m.FamilyPage)),
  add: lazyPage(() => import('@/features/add/AddRecordPage').then((m) => m.AddRecordPage)),
  blood: lazyPage(() => import('@/features/blood/BloodHomePage').then((m) => m.BloodHomePage)),
  request: lazyPage(() => import('@/features/blood/BloodRequestPage').then((m) => m.BloodRequestPage)),
  pack: lazyPage(() => import('@/features/bridgepack/BridgePackPage').then((m) => m.BridgePackPage)),
  settings: lazyPage(() => import('@/features/accessibility/AccessibilityPage').then((m) => m.AccessibilityPage)),
  invite: lazyPage(() => import('@/features/invite/InvitePage').then((m) => m.InvitePage)),
  shared: lazyPage(() => import('@/features/bridgepack/SharedPackPage').then((m) => m.SharedPackPage)),
  missing: lazyPage(() => Promise.resolve(NotFound)),
}

function accountPage(mode: AccountMode) {
  return lazyPage(() =>
    import('@/features/account/AccountPage').then(({ default: AccountPage }) => {
      const Page = () => <AccountPage mode={mode} />
      return Page
    }),
  )
}

function AccountEntry({ mode }: { mode: AccountMode }) {
  const signedIn = useDemoAccess((s) => s.signedIn)
  const { state, search } = useLocation()
  const referral = referralFrom(search)
  if (signedIn) return <Navigate replace to={referral ? joinPath(referral) : accountDestination(state)} />
  return <Screen page={page[mode]} shape="account" />
}

function RootLayout() {
  const reduced = useReducedMotionConfig()
  useEffect(fetchScreensWhenIdle, [])
  return (
    <DoelCompanion reduced={!!reduced}>
      <Outlet />
      <ScrollRestoration />
    </DoelCompanion>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, element: <Screen page={page.landing} shape="landing" /> },
      { path: 'login', element: <AccountEntry mode="login" /> },
      { path: 'register', element: <AccountEntry mode="register" /> },
      { path: 'forgot-password', element: <AccountEntry mode="reset" /> },
      { path: 'join/:code', element: <Screen page={page.join} shape="page" /> },
      { path: 'design', element: <Screen page={page.design} shape="page" /> },
      {
        // Every in-app screen sits inside the shell (navigation, settings, toasts), which stays put between them.
        element: (
          <Suspense key="shell" fallback={<ShellSkeleton shape="home" />}>
            <page.shell.Page />
          </Suspense>
        ),
        children: [
          { path: 'invite', element: <Screen page={page.invite} shape="invite" /> },
          { path: 'home', element: <Screen page={page.home} shape="home" /> },
          { path: 'timeline', element: <Screen page={page.timeline} shape="timeline" /> },
          { path: 'records/:id', element: <Screen page={page.record} shape="record" /> },
          { path: 'records/:id/explain', element: <Screen page={page.explain} shape="explain" /> },
          { path: 'family', element: <Screen page={page.family} shape="family" /> },
          { path: 'add', element: <Screen page={page.add} shape="add" /> },
          { path: 'blood', element: <Screen page={page.blood} shape="blood" /> },
          { path: 'blood/request', element: <Screen page={page.request} shape="request" /> },
          { path: 'bridge-pack', element: <Screen page={page.pack} shape="pack" /> },
          { path: 'settings/accessibility', element: <Screen page={page.settings} shape="settings" /> },
        ],
      },
      // What a doctor sees after scanning a Bridge Pack's QR code: no app shell (BP-04, BP-05).
      { path: 'share/:token', element: <Screen page={page.shared} shape="page" /> },
      { path: '*', element: <Screen page={page.missing} shape="page" /> },
    ],
  },
])

export function App() {
  const { reducedMotion } = useApplySettings()
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
        <RouterProvider router={router} />
      </MotionConfig>
    </QueryClientProvider>
  )
}
