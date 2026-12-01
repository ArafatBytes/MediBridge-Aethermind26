import { AudioLines, Check, Minus, Plus, Square, X } from 'lucide-react'
import { RadioGroup, Slider, Switch, ToggleGroup } from 'radix-ui'
import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { RecordGlyph } from '@/components/glyphs/RecordGlyph'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import {
  THEMES,
  TEXT_SCALE_MAX,
  TEXT_SCALE_MIN,
  TEXT_SCALE_STEP,
  useSettings,
  type Lang,
  type MotionPref,
  type ThemeId,
} from '@/state/settings'
import './access.css'

export const THEME_KEY = {
  default: 'default',
  dark: 'dark',
  contrast: 'contrast',
  'cvd-rg': 'cvdRg',
  'cvd-by': 'cvdBy',
  mono: 'mono',
} as const satisfies Record<ThemeId, string>

/** A card-shaped radio option; the chosen one gets a ring and a check mark, not just a colour (AX-02). */
export const optionCard =
  'group relative flex min-h-24 flex-col items-start gap-1.5 rounded-md border-theme border-line bg-surface p-3 text-start text-ink ' +
  'transition-[border-color,box-shadow] duration-200 hover:border-brand ' +
  'data-[state=checked]:border-brand data-[state=checked]:shadow-[0_0_0_2px_var(--mb-brand)]'

/** The option's name. A long word may break rather than push past the card at 200% text. */
export const optionTitle = 'max-w-full pe-6 font-semibold leading-snug [overflow-wrap:anywhere]'

export function OptionCheck() {
  return (
    <RadioGroup.Indicator className="absolute end-2.5 top-2.5 grid size-5 place-items-center rounded-full bg-brand text-on-brand">
      <Check className="size-3.5" strokeWidth={3} aria-hidden />
    </RadioGroup.Indicator>
  )
}

/** Each option renders inside its own theme, so it previews itself (AX-01, AX-04). */
export function ThemePicker({ showHints = true, className }: { showHints?: boolean; className?: string }) {
  const { t } = useTranslation()
  const theme = useSettings((s) => s.theme)
  const update = useSettings((s) => s.update)

  return (
    <RadioGroup.Root
      value={theme}
      onValueChange={(value) => update({ theme: value as ThemeId })}
      aria-label={t('settings.theme.label')}
      // Columns follow the space available, not the screen, so the grid also
      // works in a narrow panel and at 200% text.
      className={cn('grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-2.5', className)}
    >
      {THEMES.map((id) => {
        const key = THEME_KEY[id]
        return (
          <RadioGroup.Item key={id} value={id} data-theme={id} className={optionCard}>
            <span className="flex items-center gap-1 pe-7" aria-hidden>
              <RecordGlyph type="rx" size={15} />
              <RecordGlyph type="lab" size={15} />
              <RecordGlyph type="stay" size={15} />
              <RecordGlyph type="vax" size={15} />
            </span>
            <span className={optionTitle}>{t(`settings.theme.${key}`)}</span>
            {showHints && <span className="text-xs leading-snug text-muted">{t(`settings.theme.${key}Hint`)}</span>}
            <OptionCheck />
          </RadioGroup.Item>
        )
      })}
    </RadioGroup.Root>
  )
}

interface RangeProps {
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  labelledBy: string
  describedBy?: string
  valueText: string
}

/** A slider that also works with one tap on the track and with the arrow keys, so nothing needs dragging (WCAG 2.5.7). */
export function Range({ value, min, max, step, onChange, labelledBy, describedBy, valueText }: RangeProps) {
  return (
    <Slider.Root
      value={[value]}
      min={min}
      max={max}
      step={step}
      onValueChange={([next]) => onChange(next)}
      aria-labelledby={labelledBy}
      className="relative flex h-11 min-w-0 flex-1 touch-none select-none items-center"
    >
      <Slider.Track className="relative h-2 grow overflow-hidden rounded-full bg-line">
        <Slider.Range className="absolute h-full rounded-full bg-brand" />
      </Slider.Track>
      <Slider.Thumb
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-valuetext={valueText}
        // The thumb looks small but answers to a 44px area around it.
        className="relative block size-7 rounded-full border-[3px] border-brand bg-surface shadow-2 transition-transform before:absolute before:-inset-2.5 hover:scale-110"
      />
    </Slider.Root>
  )
}

/** Text size from 100% to 200%, with buttons as well as a slider (WCAG 2.5.7). */
export function TextSizeControl() {
  const { t } = useTranslation()
  const labelId = useId()
  const hintId = useId()
  const { textScale, language, update } = useSettings()
  const percent = formatNumber(Math.round(textScale * 100), language)
  const set = (value: number) =>
    update({ textScale: Math.min(TEXT_SCALE_MAX, Math.max(TEXT_SCALE_MIN, Math.round(value * 4) / 4)) })

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <p id={labelId} className="font-semibold">
          {t('settings.textSize.label')}
        </p>
        <span className="tabular text-lg font-bold text-brand-strong">{percent}%</span>
      </div>
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          className="size-11 shrink-0 px-0 simple:size-14 simple:px-0"
          aria-label={t('settings.textSize.smaller')}
          disabled={textScale <= TEXT_SCALE_MIN}
          onClick={() => set(textScale - TEXT_SCALE_STEP)}
        >
          <Minus aria-hidden />
        </Button>
        <Range
          value={textScale}
          min={TEXT_SCALE_MIN}
          max={TEXT_SCALE_MAX}
          step={TEXT_SCALE_STEP}
          onChange={set}
          labelledBy={labelId}
          describedBy={hintId}
          valueText={`${percent}%`}
        />
        <Button
          variant="secondary"
          size="sm"
          className="size-11 shrink-0 px-0 simple:size-14 simple:px-0"
          aria-label={t('settings.textSize.larger')}
          disabled={textScale >= TEXT_SCALE_MAX}
          onClick={() => set(textScale + TEXT_SCALE_STEP)}
        >
          <Plus aria-hidden />
        </Button>
      </div>
      <p id={hintId} className="text-sm text-muted">
        {t('settings.textSize.hint')}
      </p>
    </div>
  )
}

const segmentItem =
  'inline-flex min-h-11 items-center justify-center rounded-full px-4 py-1 text-sm font-semibold leading-tight text-muted transition-colors ' +
  'hover:text-ink data-[state=on]:bg-brand data-[state=on]:text-on-brand simple:min-h-12 simple:px-5 simple:text-base'

interface SegmentedProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: readonly { value: T; label: ReactNode }[]
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}

/** A row of pills where exactly one is chosen. The arrow keys move between them, and the row wraps when space is short. */
export function Segmented<T extends string>({ value, onChange, options, className, ...label }: SegmentedProps<T>) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(next) => next && onChange(next as T)}
      className={cn('inline-flex flex-wrap rounded-[1.6rem] border-theme border-line bg-surface p-1', className)}
      {...label}
    >
      {options.map((option) => (
        <ToggleGroup.Item key={option.value} value={option.value} className={segmentItem}>
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}

export function LanguageSwitch({ className }: { className?: string }) {
  const { t } = useTranslation()
  const language = useSettings((s) => s.language)
  const update = useSettings((s) => s.update)

  return (
    <ToggleGroup.Root
      type="single"
      value={language}
      onValueChange={(value) => value && update({ language: value as Lang })}
      aria-label={t('settings.language.label')}
      className={cn('inline-flex flex-wrap rounded-[1.6rem] border-theme border-line bg-surface p-1', className)}
    >
      <ToggleGroup.Item value="bn" lang="bn" className={segmentItem}>
        বাংলা
      </ToggleGroup.Item>
      <ToggleGroup.Item value="en" lang="en" className={segmentItem}>
        English
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  )
}

const MOTION: readonly MotionPref[] = ['system', 'reduce', 'full']

/** Reduced motion (AX-12). Pass `labelledBy` when a heading nearby already names the control. */
export function MotionPicker({ labelledBy }: { labelledBy?: string }) {
  const { t } = useTranslation()
  const ownLabel = useId()
  const motion = useSettings((s) => s.motion)
  const update = useSettings((s) => s.update)
  const segments = (
    <Segmented
      value={motion}
      onChange={(value) => update({ motion: value })}
      options={MOTION.map((value) => ({ value, label: t(`settings.motion.${value}`) }))}
      aria-labelledby={labelledBy ?? ownLabel}
    />
  )
  if (labelledBy) return segments

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-1">
      <p id={ownLabel} className="font-semibold">
        {t('settings.motion.label')}
      </p>
      {segments}
    </div>
  )
}

/** An on/off switch. The thumb shows a check or a cross, so its state never relies on colour (AX-02). */
export function Toggle({ checked, className, ...props }: ComponentPropsWithoutRef<typeof Switch.Root>) {
  return (
    <Switch.Root
      checked={checked}
      className={cn(
        // The switch is 32px tall but answers to a 44px area.
        'relative h-8 w-14 shrink-0 rounded-full bg-muted transition-colors duration-200 before:absolute before:-inset-y-1.5 before:inset-x-0',
        'data-[state=checked]:bg-brand disabled:cursor-not-allowed disabled:opacity-60 simple:h-10 simple:w-18',
        className,
      )}
      {...props}
    >
      <Switch.Thumb className="grid size-6 translate-x-1 place-items-center rounded-full bg-surface text-muted shadow-1 transition-transform duration-200 ease-out-soft data-[state=checked]:translate-x-7 data-[state=checked]:text-brand simple:size-8 simple:data-[state=checked]:translate-x-9">
        {checked ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3.5" strokeWidth={3} aria-hidden />}
      </Switch.Thumb>
    </Switch.Root>
  )
}

interface SettingSwitchProps {
  label: string
  hint?: string
  icon?: ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}

/** A labelled switch. At large text sizes the switch drops under its label instead of squeezing it. */
export function SettingSwitch({ label, hint, icon, checked, onCheckedChange, disabled }: SettingSwitchProps) {
  const id = useId()
  const hintId = useId()

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 py-2.5">
      <div className="flex min-w-0 flex-[1_1_9rem] items-start gap-3">
        {icon && (
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand-strong [&_svg]:size-5">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <label htmlFor={id} className="block font-semibold leading-snug">
            {label}
          </label>
          {hint && (
            <p id={hintId} className="text-sm leading-snug text-muted">
              {hint}
            </p>
          )}
        </div>
      </div>
      <Toggle
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-describedby={hint ? hintId : undefined}
      />
    </div>
  )
}

/** Shown wherever a focus sound can be stopped: what is playing, in words and moving bars, and a Stop button (AX-09). */
export function NowPlaying({ onStop }: { onStop?: (button: HTMLButtonElement) => void }) {
  const { t } = useTranslation()
  const language = useSettings((s) => s.language)
  const focusSound = useSettings((s) => s.focusSound)
  const soundTimer = useSettings((s) => s.soundTimer)
  const update = useSettings((s) => s.update)
  if (focusSound === 'off') return null

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] bg-brand-soft p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
        <AudioLines className="ax-playing size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-[1_1_10rem]">
        <p className="font-semibold leading-snug text-brand-strong">{t('access.focus.playing', { sound: t(`access.sound.${focusSound}`) })}</p>
        <p className="text-sm leading-snug text-ink">
          {soundTimer > 0 ? t('access.focus.endsAfter', { n: formatNumber(soundTimer, language) }) : t('access.focus.endsNever')}
        </p>
      </div>
      <Button
        variant="brand"
        onClick={(event) => {
          onStop?.(event.currentTarget)
          update({ focusSound: 'off' })
        }}
      >
        <Square aria-hidden />
        {t('access.focus.stop')}
      </Button>
    </div>
  )
}
