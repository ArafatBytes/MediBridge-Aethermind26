import { Check, CircleAlert, Hospital as HospitalIcon, Minus, Plus, UserRound } from 'lucide-react'
import { RadioGroup } from 'radix-ui'
import type { ReactNode } from 'react'
import { PersonAvatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { BLOOD_GROUPS } from '@/data/blood'
import type { BloodGroup, Hospital, Person } from '@/data/types'
import { cn } from '@/lib/cn'
import { groupText, useBloodText } from './parts'
import type { When } from './store'

/** The "Someone else" choice in "Who needs blood?". */
export const OTHER = 'other'
const MAX_UNITS = 6

/** The tick that marks the chosen option, so a choice never rests on colour alone (AX-02). */
function Tick({ className }: { className?: string }) {
  return (
    <RadioGroup.Indicator
      className={cn('grid size-6 shrink-0 place-items-center rounded-full bg-brand text-on-brand', className)}
    >
      <Check className="size-3.5" strokeWidth={3} aria-hidden />
    </RadioGroup.Indicator>
  )
}

/** One of the four big numbered steps (BB-03). */
export function StepCard({
  n,
  id,
  title,
  hint,
  children,
}: {
  n: number
  id: string
  title: string
  hint?: ReactNode
  children: ReactNode
}) {
  const { t, num } = useBloodText()
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--lp-pill)] font-display text-[1.1rem] font-bold leading-none text-[var(--lp-on-pill)] tabular"
        >
          {num(n)}
        </span>
        <div className="min-w-0 flex-1 pt-1">
          <h2 id={id} className="text-[1.25rem] font-semibold leading-snug">
            <span className="sr-only">{t('blood.request.step', { n: num(n) })} </span>
            {title}
          </h2>
          {hint}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </Card>
  )
}

export interface WhoOption {
  id: string
  person?: Person
  /** The line under the name: the relation, already in the reader's language. */
  note: string
}

/** "Who needs blood?": picking a relative fills in what the app already knows about them (WCAG 3.3.7). */
export function WhoPicker({
  labelledBy,
  options,
  value,
  onChange,
}: {
  labelledBy: string
  options: WhoOption[]
  value: string
  onChange: (id: string) => void
}) {
  const { t, L } = useBloodText()
  return (
    <RadioGroup.Root value={value} onValueChange={onChange} aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
      {options.map(({ id, person, note }) => (
        <RadioGroup.Item
          key={id}
          value={id}
          className={cn(
            'flex min-h-14 items-center gap-2.5 rounded-full border-theme border-[var(--lp-line-strong)] bg-surface py-1.5 ps-1.5 pe-3 text-start',
            'transition-colors hover:bg-surface-2 data-[state=checked]:border-[var(--lp-pill)] data-[state=checked]:bg-[var(--lp-pill)] data-[state=checked]:text-[var(--lp-on-pill)]',
          )}
        >
          {person ? (
            <PersonAvatar person={person} size={44} />
          ) : (
            <span
              aria-hidden
              className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-dashed border-current opacity-70"
            >
              <UserRound className="size-5" />
            </span>
          )}
          <span className="min-w-0 pe-1 leading-tight">
            <span className="block font-semibold">{person ? L(person.shortName) : t('blood.request.other')}</span>
            <span className="block text-[0.82rem]">{note}</span>
          </span>
          <Tick className="bg-[var(--lp-on-pill)] text-[var(--lp-pill)]" />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}

/** Step 1 · Eight large choices, each with the group's name in words. */
export function GroupPicker({
  labelledBy,
  describedBy,
  value,
  onChange,
}: {
  labelledBy: string
  describedBy?: string
  value: BloodGroup | null
  onChange: (group: BloodGroup) => void
}) {
  const { t } = useBloodText()
  return (
    <RadioGroup.Root
      // Radix needs a string; an empty one means "nothing chosen yet".
      value={value ?? ''}
      onValueChange={(g) => onChange(g as BloodGroup)}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,3.6rem),1fr))] gap-2 sm:grid-cols-4"
    >
      {BLOOD_GROUPS.map((g) => (
        <RadioGroup.Item
          key={g}
          value={g}
          className={cn(
            'group relative grid min-h-[4.75rem] content-center justify-items-center gap-1 rounded-[18px] border-theme border-[var(--lp-line-strong)] bg-surface px-1 py-2.5',
            'transition-[background-color,border-color,box-shadow] hover:border-danger data-[state=checked]:border-danger data-[state=checked]:bg-danger data-[state=checked]:text-on-brand data-[state=checked]:shadow-2',
          )}
        >
          <span lang="en" className="font-display text-[1.6rem] font-bold leading-none tabular">
            {groupText(g)}
          </span>
          <span className="text-[0.78rem] font-semibold leading-tight text-muted group-data-[state=checked]:text-on-brand">
            {t(`blood.groupName.${g}`)}
          </span>
          <Tick className="absolute -right-1.5 -top-1.5 bg-surface text-danger ring-2 ring-danger" />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}

/** Step 2 · One to six bags, with buttons either side of the number. */
export function UnitStepper({ labelledBy, value, onChange }: { labelledBy: string; value: number; onChange: (n: number) => void }) {
  const { t, bags } = useBloodText()
  // aria-disabled, not disabled: a disabled button drops the keyboard focus that just reached the limit.
  const limit = 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50'
  return (
    <div role="group" aria-labelledby={labelledBy} className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button
        variant="secondary"
        className={cn('size-12 px-0 simple:size-14', limit)}
        aria-label={t('blood.request.unitsLess')}
        aria-disabled={value <= 1}
        onClick={() => value > 1 && onChange(value - 1)}
      >
        <Minus aria-hidden />
      </Button>
      <output aria-live="polite" className="lp-display min-w-[6.5rem] text-center text-[2.3rem] leading-none tabular">
        {bags(value)}
      </output>
      <Button
        variant="secondary"
        className={cn('size-12 px-0 simple:size-14', limit)}
        aria-label={t('blood.request.unitsMore')}
        aria-disabled={value >= MAX_UNITS}
        onClick={() => value < MAX_UNITS && onChange(value + 1)}
      >
        <Plus aria-hidden />
      </Button>
      <p className="basis-full text-sm text-muted">{t('blood.request.unitsHint')}</p>
    </div>
  )
}

/** Step 3 · Hospitals as radio cards. */
export function HospitalPicker({
  labelledBy,
  hospitals,
  value,
  onChange,
}: {
  labelledBy: string
  hospitals: Hospital[]
  value: string
  onChange: (id: string) => void
}) {
  const { L } = useBloodText()
  return (
    <RadioGroup.Root
      value={value}
      onValueChange={onChange}
      aria-labelledby={labelledBy}
      className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-2"
    >
      {hospitals.map((h) => (
        <RadioGroup.Item
          key={h.id}
          value={h.id}
          className={cn(
            'flex min-h-16 items-center gap-3 rounded-[18px] border-theme border-[var(--lp-line-strong)] bg-surface p-3 text-start',
            'transition-colors hover:bg-surface-2 data-[state=checked]:border-brand data-[state=checked]:bg-brand-soft',
          )}
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-surface-2 text-brand-strong">
            <HospitalIcon className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1 leading-snug">
            <span className="block font-semibold">{L(h.name)}</span>
            <span className="block text-sm text-muted">{L(h.area)}</span>
          </span>
          <Tick />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}

const WHENS: When[] = ['asap', 'today', 'tomorrow']

/** Step 4 · As soon as possible, or a time today or tomorrow (a native time field). */
export function WhenPicker({
  labelledBy,
  when,
  time,
  past,
  onWhen,
  onTime,
}: {
  labelledBy: string
  when: When
  time: string
  /** "Today" at a time that has already gone by. */
  past: boolean
  onWhen: (when: When) => void
  onTime: (time: string) => void
}) {
  const { t } = useBloodText()
  return (
    <div className="space-y-3">
      <RadioGroup.Root
        value={when}
        onValueChange={(w) => onWhen(w as When)}
        aria-labelledby={labelledBy}
        className="flex flex-wrap gap-2"
      >
        {WHENS.map((w) => (
          <RadioGroup.Item
            key={w}
            value={w}
            className={cn(
              'flex min-h-12 items-center gap-2 rounded-full border-theme border-[var(--lp-line-strong)] bg-surface px-4 py-2 text-start font-semibold',
              'transition-colors hover:bg-surface-2 data-[state=checked]:border-brand data-[state=checked]:bg-brand-soft data-[state=checked]:text-brand-strong',
            )}
          >
            {t(`blood.request.${w}`)}
            <Tick className="size-5" />
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      {when !== 'asap' && (
        <label className="flex w-fit flex-wrap items-center gap-x-3 gap-y-1.5 font-semibold">
          {t('blood.request.time')}
          <input
            type="time"
            value={time}
            // Clearing the field keeps the last valid time rather than sending an empty one.
            onChange={(e) => e.target.value && onTime(e.target.value)}
            aria-describedby={past ? 'bb-time-past' : undefined}
            className="min-h-12 rounded-[14px] border-theme border-[var(--lp-line-strong)] bg-surface px-3 text-[1.05rem] font-semibold text-ink tabular"
          />
        </label>
      )}
      {past && (
        <p id="bb-time-past" className="flex items-start gap-2 text-[0.92rem] font-semibold leading-snug text-accent-strong">
          <CircleAlert aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
          {t('blood.request.timePast')}
        </p>
      )}
    </div>
  )
}
