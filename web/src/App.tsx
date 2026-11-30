import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { createBrowserRouter, Outlet, ScrollRestoration } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { NotFound } from '@/features/system/NotFound'
import { PageLoader } from '@/features/system/PageLoader'
import { useApplySettings } from '@/state/useApplySettings'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false } },
})

function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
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
      {
        index: true,
        lazy: () => import('@/features/landing/LandingPage').then((m) => ({ Component: m.LandingPage })),
      },
      {
        path: 'design',
        lazy: () => import('@/features/design/DesignPage').then((m) => ({ Component: m.DesignPage })),
      },
      {
        // Every in-app screen sits inside the shell (navigation, settings, toasts).
        lazy: () => import('@/components/layout/AppShell').then((m) => ({ Component: m.AppShell })),
        children: [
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
          // Screens still being built this week (Phase 1, steps 3–8).
          ...['add', 'blood/request', 'settings/accessibility'].map((path) => ({
            path,
            lazy: () => import('@/features/system/ComingSoon').then((m) => ({ Component: m.ComingSoon })),
          })),
        ],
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
