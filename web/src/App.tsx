import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig, useReducedMotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { DoelCompanion } from '@/components/brand/doel/DoelCompanion'
import { accountDestination, useDemoAccess } from '@/features/account/access'
import type { AccountMode } from '@/features/account/copy'
import { joinPath, referralFrom } from '@/features/invite/links'
import { NotFound } from '@/features/system/NotFound'
import { PageLoader } from '@/features/system/PageLoader'
import { useApplySettings } from '@/state/useApplySettings'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
})

const AccountPage = lazy(() => import('@/features/account/AccountPage'))
const DoelHomepage = lazy(() => import('@/features/landing/LandingPage').then((m) => ({ default: m.LandingPage })))

function AccountEntry({ mode }: { mode: AccountMode }) {
  const signedIn = useDemoAccess((s) => s.signedIn)
  const { state, search } = useLocation()
  const referral = referralFrom(search)
  if (signedIn && mode !== 'welcome') return <Navigate replace to={referral ? joinPath(referral) : accountDestination(state)} />
  return (
    <Suspense fallback={<PageLoader />}>
      {signedIn ? <DoelHomepage /> : <AccountPage key={mode} mode={mode} />}
    </Suspense>
  )
}

function RootLayout() {
  const reduced = useReducedMotionConfig()
  return (
    <DoelCompanion reduced={!!reduced}>
      <Outlet />
      <ScrollRestoration />
    </DoelCompanion>
  )
}

// Every screen is its own chunk, so phones on weak connections only download
// what they open (plan §5.9).
const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    HydrateFallback: PageLoader,
    children: [
      { index: true, element: <AccountEntry mode="welcome" /> },
      { path: 'login', element: <AccountEntry mode="login" /> },
      { path: 'register', element: <AccountEntry mode="register" /> },
      { path: 'forgot-password', element: <AccountEntry mode="reset" /> },
      { path: 'join/:code', lazy: () => import('@/features/invite/JoinPage').then((m) => ({ Component: m.JoinPage })) },
      {
        path: 'design',
        lazy: () => import('@/features/design/DesignPage').then((m) => ({ Component: m.DesignPage })),
      },
      {
        // Every in-app screen sits inside the shell (navigation, settings, toasts).
        lazy: () => import('@/components/layout/AppShell').then((m) => ({ Component: m.AppShell })),
        children: [
          { path: 'invite', lazy: () => import('@/features/invite/InvitePage').then((m) => ({ Component: m.InvitePage })) },
          {
            path: 'home',
            lazy: () => import('@/features/home/HomePage').then((m) => ({ Component: m.HomePage })),
          },
          {
            path: 'timeline',
            lazy: () => import('@/features/timeline/TimelinePage').then((m) => ({ Component: m.TimelinePage })),
          },
          {
            path: 'records/:id',
            lazy: () => import('@/features/records/RecordPage').then((m) => ({ Component: m.RecordPage })),
          },
          {
            path: 'records/:id/explain',
            lazy: () => import('@/features/explain/ExplainPage').then((m) => ({ Component: m.ExplainPage })),
          },
          {
            path: 'family',
            lazy: () => import('@/features/family/FamilyPage').then((m) => ({ Component: m.FamilyPage })),
          },
          {
            path: 'add',
            lazy: () => import('@/features/add/AddRecordPage').then((m) => ({ Component: m.AddRecordPage })),
          },
          {
            path: 'blood',
            lazy: () => import('@/features/blood/BloodHomePage').then((m) => ({ Component: m.BloodHomePage })),
          },
          {
            path: 'blood/request',
            lazy: () => import('@/features/blood/BloodRequestPage').then((m) => ({ Component: m.BloodRequestPage })),
          },
          {
            path: 'bridge-pack',
            lazy: () => import('@/features/bridgepack/BridgePackPage').then((m) => ({ Component: m.BridgePackPage })),
          },
          {
            path: 'settings/accessibility',
            lazy: () =>
              import('@/features/accessibility/AccessibilityPage').then((m) => ({ Component: m.AccessibilityPage })),
          },
        ],
      },
      {
        // What a doctor sees after scanning a Bridge Pack's QR code: no app shell (BP-04, BP-05).
        path: 'share/:token',
        lazy: () => import('@/features/bridgepack/SharedPackPage').then((m) => ({ Component: m.SharedPackPage })),
      },
      { path: '*', Component: NotFound },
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
