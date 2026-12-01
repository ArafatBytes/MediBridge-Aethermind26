import { ToggleGroup } from 'radix-ui'
import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

interface ChoiceProps<T extends string> {
  label: string
  /** Keep the label for screen readers only, where the place already says what is chosen. */
  hideLabel?: boolean
  hint?: string
  value: T
  onChange: (value: T) => void
  children: ReactNode
}

/**
 * One choice out of a few, as a labelled row of pills that wraps on a narrow
 * phone. The arrow keys move between the pills (Radix roving focus).
 */
export function Choice<T extends string>({ label, hideLabel, hint, value, onChange, children }: ChoiceProps<T>) {
  const id = useId()
  return (
    <div className="min-w-0">
      <p id={id} className={hideLabel ? 'sr-only' : 'lp-eyebrow'}>
        {label}
      </p>
      <ToggleGroup.Root
        type="single"
        value={value}
        // Pressing the chosen pill again must not clear the choice.
        onValueChange={(next) => next && onChange(next as T)}
        aria-labelledby={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={cn(
          'flex w-fit max-w-full flex-wrap gap-1 rounded-[26px] border-theme border-[var(--lp-line-strong)] bg-surface-2 p-1',
          !hideLabel && 'mt-2',
        )}
      >
        {children}
      </ToggleGroup.Root>
      {hint ? <p id={`${id}-hint`} className="mt-1.5 text-[0.85rem] leading-snug text-muted">{hint}</p> : null}
    </div>
  )
}

export function ChoiceOption({ value, lang, className, children }: { value: string; lang?: string; className?: string; children: ReactNode }) {
  return (
    <ToggleGroup.Item
      value={value}
      lang={lang}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-1.5 text-start text-[0.92rem] font-semibold leading-tight text-muted transition-colors',
        'hover:text-ink data-[state=on]:bg-[var(--lp-pill)] data-[state=on]:text-[var(--lp-on-pill)] simple:min-h-14',
        className,
      )}
    >
      {children}
    </ToggleGroup.Item>
  )
}

/** The two languages a pack can be read in, each written in its own script. */
export function LanguageOptions() {
  const { t } = useTranslation()
  return (['en', 'bn'] as const).map((l) => (
    <ChoiceOption key={l} value={l} lang={l}>
      {t(`pack.languageName.${l}`)}
    </ChoiceOption>
  ))
}
