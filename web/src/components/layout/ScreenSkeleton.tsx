import { useTranslation } from 'react-i18next'
import { DoelPerch } from '@/components/brand/Doel'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/cn'
import { useSettings } from '@/state/settings'

export type ScreenShape =
  | 'home'
  | 'timeline'
  | 'record'
  | 'explain'
  | 'family'
  | 'blood'
  | 'request'
  | 'add'
  | 'pack'
  | 'settings'
  | 'invite'
  | 'landing'
  | 'account'
  | 'page'

/** A card with the outline of its words: a round picture and a title, then lines of text. */
function CardOutline({ className, lines = 3, plain = false }: { className?: string; lines?: number; plain?: boolean }) {
  const widths = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3', 'w-5/6', 'w-3/4']
  return (
    <div className={cn('overflow-hidden rounded-lg border border-[var(--lp-line)] bg-surface p-5 shadow-1 sm:p-6', className)}>
      {!plain && (
        <div className="mb-5 flex items-center gap-3">
          <Skeleton className="size-11 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/5 rounded-full" />
            <Skeleton className="h-3 w-3/5 rounded-full" />
          </div>
        </div>
      )}
      <div className="space-y-3">
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} className={cn('h-3.5 rounded-full', widths[i % widths.length])} />
        ))}
      </div>
    </div>
  )
}

/** Where the page header will be: Doel, the small line above, the serif title and the line under it. */
function Header({ doel = true }: { doel?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      {/* Doel himself keeps his place from screen to screen */}
      {doel && <DoelPerch className="doel-page-portrait" pose="listening" />}
      <div className="min-w-0 flex-1 space-y-3">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-10 w-full max-w-md rounded-full" />
        <Skeleton className="h-4 w-full max-w-xs rounded-full" />
      </div>
    </div>
  )
}

const Pill = ({ className }: { className?: string }) => <Skeleton className={cn('h-10 w-32 rounded-full', className)} />

function SimpleHome() {
  return (
    <>
      <Header />
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 rounded-[28px] sm:h-44" />
        ))}
      </div>
    </>
  )
}

/** The grey outline of each screen, close enough that nothing jumps when the real one takes its place. */
function Shape({ shape }: { shape: ScreenShape }) {
  const simple = useSettings((s) => s.simpleMode)
  switch (shape) {
    case 'home':
      if (simple) return <SimpleHome />
      return (
        <>
          <Header />
          <CardOutline className="h-44 sm:h-24" lines={1} plain />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            <div className="space-y-4">
              <CardOutline className="h-72" lines={7} />
              <CardOutline className="h-28" lines={2} />
            </div>
            <div className="space-y-4">
              <CardOutline className="h-44" lines={4} />
              <CardOutline className="h-44" lines={4} />
            </div>
          </div>
        </>
      )
    case 'timeline':
      return (
        <>
          <Header />
          <div className="space-y-5 rounded-lg border border-[var(--lp-line)] bg-surface p-4 sm:p-6">
            <div className="flex flex-wrap gap-2">
              <Pill />
              <Pill className="w-28" />
              <Pill className="w-36" />
            </div>
            <Skeleton className="h-[500px] rounded-[22px]" />
          </div>
        </>
      )
    case 'record':
      return (
        <>
          <Pill className="w-40" />
          <Header doel={false} />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <CardOutline className="h-96 max-lg:order-2" lines={10} />
            <div className="space-y-4">
              <CardOutline className="h-28" lines={2} />
              <CardOutline className="h-80" lines={9} />
            </div>
          </div>
        </>
      )
    case 'explain':
      return (
        <>
          <Pill className="w-40" />
          <Header doel={false} />
          <Skeleton className="h-64 rounded-[32px]" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <CardOutline className="h-80" lines={9} />
            <CardOutline className="h-56" lines={5} />
          </div>
        </>
      )
    case 'family':
      return (
        <>
          <Header />
          <CardOutline className="h-40" lines={2} />
          <div className="grid gap-4 lg:grid-cols-3">
            <CardOutline className="h-96 lg:col-span-2" lines={10} />
            <CardOutline className="h-96" lines={10} />
          </div>
        </>
      )
    case 'blood':
      return (
        <>
          <Header />
          <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <CardOutline className="h-64" lines={6} />
            <CardOutline className="h-64" lines={6} />
          </div>
          <CardOutline className="h-64" lines={6} />
        </>
      )
    case 'request':
      return (
        <>
          <Header />
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <Skeleton className="h-80 rounded-[28px] lg:col-start-2 lg:row-start-1" />
            <div className="space-y-4">
              <CardOutline className="h-36" lines={2} />
              <CardOutline className="h-60" lines={6} />
              <CardOutline className="h-40" lines={2} />
            </div>
          </div>
        </>
      )
    case 'add':
      return (
        <>
          <Header />
          <div className="grid gap-4 sm:grid-cols-2">
            <CardOutline className="h-[31rem]" lines={12} />
            <CardOutline className="h-[31rem]" lines={12} />
          </div>
        </>
      )
    case 'pack':
      return (
        <>
          <Header />
          <CardOutline className="h-44" lines={4} />
          <CardOutline className="h-[34rem]" lines={14} />
        </>
      )
    case 'settings':
      return (
        <>
          <Header doel={false} />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-4">
              <CardOutline className="h-96" lines={10} />
              <CardOutline className="h-40" lines={2} />
            </div>
            <CardOutline className="h-96 max-xl:order-first max-xl:h-64" lines={9} />
          </div>
        </>
      )
    case 'invite':
      return (
        <>
          <CardOutline className="h-72" lines={7} />
          <div className="grid gap-4 sm:grid-cols-2">
            <CardOutline className="h-60" lines={6} />
            <CardOutline className="h-60" lines={6} />
          </div>
          <CardOutline className="h-80" lines={9} />
        </>
      )
    case 'landing':
      return (
        <>
          <Skeleton className="h-14 rounded-full" />
          <div className="grid items-center gap-8 pt-8 lg:grid-cols-[1.32fr_1fr] lg:pt-16">
            <div className="space-y-5 max-lg:order-2">
              <Skeleton className="h-9 w-64 max-w-full rounded-full" />
              <Skeleton className="h-14 rounded-full" />
              <Skeleton className="h-14 w-4/5 rounded-full" />
              <Skeleton className="h-24 max-w-xl rounded-[22px]" />
              <Skeleton className="h-14 w-60 rounded-full" />
            </div>
            <Skeleton className="mx-auto aspect-square w-[min(54vw,380px)] rounded-full" />
          </div>
        </>
      )
    case 'account':
      return (
        <>
          <Skeleton className="h-12 w-44 rounded-full" />
          <div className="grid items-center gap-8 pt-6 md:grid-cols-2 md:gap-16">
            <div className="w-full max-w-[420px] space-y-5">
              <Skeleton className="h-12 w-4/5 rounded-full" />
              <Skeleton className="h-5 w-3/5 rounded-full" />
              <Skeleton className="h-28 rounded-[16px]" />
              <Skeleton className="h-12 rounded-[13px]" />
              <Skeleton className="h-12 rounded-[13px]" />
              <Skeleton className="h-14 rounded-full" />
            </div>
            <Skeleton className="aspect-[1.2] rounded-[30px]" />
          </div>
        </>
      )
    case 'page':
      return (
        <>
          <Skeleton className="h-14 rounded-full" />
          <Header />
          <CardOutline className="h-64" lines={6} />
          <CardOutline className="h-80" lines={9} />
        </>
      )
  }
}

/** Screens outside the app shell bring their own page margins. */
const BARE: ScreenShape[] = ['landing', 'account', 'page']

export function ScreenSkeleton({ shape, className }: { shape: ScreenShape; className?: string }) {
  const { t } = useTranslation()
  const bare = BARE.includes(shape)
  return (
    <div
      role="status"
      className={cn(
        bare ? 'lp min-h-dvh px-4 py-4 sm:px-6' : 'min-h-[110vh]',
        className,
      )}
    >
      <span className="sr-only">{t('app.loading')}</span>
      <div aria-hidden className={cn('space-y-6', bare && 'mx-auto max-w-[76rem]')}>
        <Shape shape={shape} />
      </div>
    </div>
  )
}

/** The app's frame, for the moment before the frame itself has loaded (from the homepage or the login screen). */
export function ShellSkeleton({ shape }: { shape: ScreenShape }) {
  return (
    <div className="lp min-h-dvh lg:grid lg:grid-cols-[288px_minmax(0,1fr)]">
      <div aria-hidden className="hidden p-3 lg:block">
        <div className="lp-glass h-[calc(100dvh-1.5rem)] space-y-4 rounded-[28px] p-4">
          <Skeleton className="h-10 w-40 rounded-full" />
          <Skeleton className="h-14 rounded-full" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 w-4/5 rounded-full" />
          ))}
        </div>
      </div>
      <div className="min-w-0">
        <div aria-hidden className="px-3 pt-8 sm:px-6 lg:pt-3">
          <Skeleton className="mx-auto h-14 max-w-5xl rounded-full" />
        </div>
        <div className="mx-auto w-full max-w-5xl px-4 pt-8 sm:px-6 lg:pt-10">
          <ScreenSkeleton shape={shape} />
        </div>
      </div>
    </div>
  )
}
