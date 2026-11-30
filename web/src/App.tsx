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
        lazy: () => import('@/features/landing/LandingPlaceholder').then((m) => ({ Component: m.LandingPlaceholder })),
      },
      {
        path: 'design',
        lazy: () => import('@/features/design/DesignPage').then((m) => ({ Component: m.DesignPage })),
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
