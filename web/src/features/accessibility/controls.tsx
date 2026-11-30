import { Check, Minus, Plus, X } from 'lucide-react'
import { RadioGroup, Slider, Switch, ToggleGroup } from 'radix-ui'
import { useId, type ReactNode } from 'react'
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

const THEME_KEY = {
  default: 'default',
  dark: 'dark',
  contrast: 'contrast',
  'cvd-rg': 'cvdRg',
  'cvd-by': 'cvdBy',
  mono: 'mono',
} as const satisfies Record<ThemeId, string>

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
          <RadioGroup.Item
            key={id}
            value={id}
            data-theme={id}
            className={cn(
              'group relative flex min-h-24 flex-col items-start gap-1.5 rounded-md border-theme border-line bg-surface p-3 text-left text-ink',
              'transition-[border-color,box-shadow] duration-200 hover:border-brand',
              'data-[state=checked]:border-brand data-[state=checked]:shadow-[0_0_0_2px_var(--mb-brand)]',
            )}
          >
            <span className="flex items-center gap-1 pr-7" aria-hidden>
              <RecordGlyph type="rx" size={15} />
              <RecordGlyph type="lab" size={15} />
              <RecordGlyph type="stay" size={15} />
              <RecordGlyph type="vax" size={15} />
            </span>
            <span className="pr-6 font-semibold leading-snug">{t(`settings.theme.${key}`)}</span>
            {showHints && <span className="text-xs leading-snug text-muted">{t(`settings.theme.${key}Hint`)}</span>}
            <RadioGroup.Indicator className="absolute right-2.5 top-2.5 grid size-5 place-items-center rounded-full bg-brand text-on-brand">
              <Check className="size-3.5" strokeWidth={3} aria-hidden />
            </RadioGroup.Indicator>
          </RadioGroup.Item>
        )
      })}
    </RadioGroup.Root>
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
        <span id={labelId} className="font-semibold">
          {t('settings.textSize.label')}
        </span>
        <span className="tabular text-lg font-bold text-brand-strong">{percent}%</span>
      </div>
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          className="size-11 px-0 simple:size-14"
          aria-label={t('settings.textSize.smaller')}
          disabled={textScale <= TEXT_SCALE_MIN}
          onClick={() => set(textScale - TEXT_SCALE_STEP)}
        >
          <Minus aria-hidden />
        </Button>
        <Slider.Root
          value={[textScale]}
          min={TEXT_SCALE_MIN}
          max={TEXT_SCALE_MAX}
          step={TEXT_SCALE_STEP}
          onValueChange={([value]) => set(value)}
          aria-labelledby={labelId}
          className="relative flex h-10 flex-1 touch-none select-none items-center"
        >
          <Slider.Track className="relative h-2 grow overflow-hidden rounded-full bg-line">
            <Slider.Range className="absolute h-full rounded-full bg-brand" />
          </Slider.Track>
          <Slider.Thumb
            aria-labelledby={labelId}
            aria-describedby={hintId}
            aria-valuetext={`${percent}%`}
            className="block size-7 rounded-full border-[3px] border-brand bg-surface shadow-2 transition-transform hover:scale-110"
          />
        </Slider.Root>
        <Button
          variant="secondary"
          size="sm"
          className="size-11 px-0 simple:size-14"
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
  'inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-semibold text-muted transition-colors ' +
  'hover:text-ink data-[state=on]:bg-brand data-[state=on]:text-on-brand simple:h-12 simple:px-5 simple:text-base'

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
      className={cn('inline-flex rounded-full border-theme border-line bg-surface p-1', className)}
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

export function MotionPicker() {
  const { t } = useTranslation()
  const labelId = useId()
  const motion = useSettings((s) => s.motion)
  const update = useSettings((s) => s.update)
  const options: MotionPref[] = ['system', 'reduce', 'full']

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-1">
      <span id={labelId} className="font-semibold">
        {t('settings.motion.label')}
      </span>
      <ToggleGroup.Root
        type="single"
        value={motion}
        onValueChange={(value) => value && update({ motion: value as MotionPref })}
        aria-labelledby={labelId}
        className="inline-flex flex-wrap rounded-[1.4rem] border-theme border-line bg-surface p-1"
      >
        {options.map((option) => (
          <ToggleGroup.Item key={option} value={option} className={segmentItem}>
            {t(`settings.motion.${option}`)}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  )
}

interface SettingSwitchProps {
  label: string
  hint?: string
  icon?: ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

/** A labelled on/off switch. The thumb shows a check or a cross, so state never relies on colour. */
export function SettingSwitch({ label, hint, icon, checked, onCheckedChange }: SettingSwitchProps) {
  const id = useId()
  const hintId = useId()

  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="flex min-w-0 items-start gap-3">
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
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-describedby={hint ? hintId : undefined}
        className="relative h-8 w-14 shrink-0 rounded-full bg-muted transition-colors duration-200 data-[state=checked]:bg-brand simple:h-10 simple:w-[4.5rem]"
      >
        <Switch.Thumb className="grid size-6 translate-x-1 place-items-center rounded-full bg-surface text-muted shadow-1 transition-transform duration-200 ease-out-soft data-[state=checked]:translate-x-7 data-[state=checked]:text-brand simple:size-8 simple:data-[state=checked]:translate-x-9">
          {checked ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <X className="size-3.5" strokeWidth={3} aria-hidden />}
        </Switch.Thumb>
      </Switch.Root>
    </div>
  )
}
