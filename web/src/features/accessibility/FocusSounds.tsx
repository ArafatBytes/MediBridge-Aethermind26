import { AudioLines, AudioWaveform, CloudRain, Info, VolumeX, Waves, type LucideIcon } from 'lucide-react'
import { RadioGroup } from 'radix-ui'
import { useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { formatNumber } from '@/lib/format'
import { useSettings, type FocusSound } from '@/state/settings'
import { refocus } from './focus'
import { NowPlaying, OptionCheck, optionCard, optionTitle, Range, Segmented } from './controls'

const SOUNDS: readonly { id: FocusSound; Icon: LucideIcon }[] = [
  { id: 'off', Icon: VolumeX },
  { id: 'white', Icon: AudioLines },
  { id: 'pink', Icon: AudioWaveform },
  { id: 'brown', Icon: Waves },
  { id: 'rain', Icon: CloudRain },
]

/** Minutes before the sound fades out; 0 plays until it is stopped. */
const TIMERS = ['15', '30', '60', '0'] as const

/**
 * Focus sounds (AX-09): a comfort setting that is off by default and makes no
 * treatment claim. Choosing a sound starts it; the engine itself is driven
 * from the app shell, so it keeps playing on other screens.
 */
export function FocusSounds() {
  const { t } = useTranslation()
  const labelId = useId()
  const volumeId = useId()
  const volumeHintId = useId()
  const timerId = useId()
  const language = useSettings((s) => s.language)
  const focusSound = useSettings((s) => s.focusSound)
  const soundVolume = useSettings((s) => s.soundVolume)
  const soundTimer = useSettings((s) => s.soundTimer)
  const update = useSettings((s) => s.update)
  const offRef = useRef<HTMLButtonElement>(null)
  const percent = `${formatNumber(Math.round(soundVolume * 100), language)}%`

  return (
    <div className="space-y-5">
      <div>
        <h3 id={labelId} className="font-semibold">
          {t('access.focus.sounds')}
        </h3>
        <p className="text-sm text-muted">{t('access.focus.soundsHint')}</p>
      </div>

      <RadioGroup.Root
        value={focusSound}
        onValueChange={(value) => update({ focusSound: value as FocusSound })}
        aria-labelledby={labelId}
        className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(8.25rem,30%)),1fr))] gap-2.5"
      >
        {SOUNDS.map(({ id, Icon }) => (
          <RadioGroup.Item key={id} ref={id === 'off' ? offRef : undefined} value={id} className={optionCard}>
            <Icon className="size-5 text-brand-strong" aria-hidden />
            <span className={optionTitle}>{t(`access.sound.${id}`)}</span>
            <span className="text-xs leading-snug text-muted">{t(`access.soundHint.${id}`)}</span>
            <OptionCheck />
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>

      {/* Announced when a sound starts, and gone when it stops. */}
      <div role="status">
        {/* Stop takes itself away; focus lands on "Off", the choice it has just made. */}
        <NowPlaying onStop={(button) => refocus(button, offRef.current)} />
      </div>

      <div className="space-y-5">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p id={volumeId} className="font-semibold">
              {t('access.focus.volume')}
            </p>
            <span className="tabular font-bold text-brand-strong">{percent}</span>
          </div>
          <div className="flex">
            <Range
              value={soundVolume}
              min={0.1}
              max={1}
              step={0.1}
              onChange={(value) => update({ soundVolume: Math.round(value * 10) / 10 })}
              labelledBy={volumeId}
              describedBy={volumeHintId}
              valueText={percent}
            />
          </div>
          <p id={volumeHintId} className="text-sm text-muted">
            {t('access.focus.volumeHint')}
          </p>
        </div>
        <div>
          <p id={timerId} className="font-semibold">
            {t('access.focus.timer')}
          </p>
          <Segmented
            value={String(soundTimer) as (typeof TIMERS)[number]}
            onChange={(value) => update({ soundTimer: Number(value) })}
            options={TIMERS.map((value) => ({
              value,
              label: value === '0' ? t('access.focus.noTimer') : t('access.focus.minutes', { n: formatNumber(Number(value), language) }),
            }))}
            aria-labelledby={timerId}
            // Two by two on a phone, one row on wider screens, one per row at very large text.
            className="mt-1.5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,6.5rem),1fr))]"
          />
          <p className="mt-1.5 text-sm text-muted">{t('access.focus.timerHint')}</p>
        </div>
      </div>

      <p className="flex items-start gap-3 rounded-[18px] border border-accent/30 bg-accent-soft p-4 text-[0.95rem] leading-relaxed text-ink">
        <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-accent-strong" />
        {t('access.focus.note')}
      </p>
    </div>
  )
}
