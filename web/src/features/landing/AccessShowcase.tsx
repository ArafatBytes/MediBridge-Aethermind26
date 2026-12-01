import { ArrowUp, Check, CheckCircle2, Moon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState } from 'react'
import { MEDICINES } from '@/data/mock/medicines'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { THEMES, TEXT_SCALE_MAX, TEXT_SCALE_MIN, TEXT_SCALE_STEP, useSettings, type ThemeId } from '@/state/settings'
import { COPY } from './copy'
import { MiniGlyph } from './HeroMocks'
import { Reveal, SectionHeading } from './parts'

/** The swatch for each theme: page, brand and the four record colours. */
function Swatch({ theme }: { theme: ThemeId }) {
  return (
    <span data-theme={theme} className="flex h-9 w-full items-center gap-1 rounded-[10px] border border-line bg-bg px-2">
      <span className="size-3.5 rounded-full bg-brand" />
      <svg viewBox="0 0 64 16" className="h-4 flex-1" aria-hidden>
        <MiniGlyph type="rx" x={8} y={8} r={5} />
        <MiniGlyph type="lab" x={24} y={8} r={5} />
        <MiniGlyph type="stay" x={40} y={8} r={4.5} />
        <MiniGlyph type="vax" x={56} y={8} r={4.5} />
      </svg>
    </span>
  )
}

export function Preview({ theme, scale, dyslexia }: { theme: ThemeId; scale: number; dyslexia: boolean }) {
  const L = useLocalized()
  const lang = useLang()
  const meds = [MEDICINES.comet500, MEDICINES.atova10]
  return (
    <div
      data-theme={theme}
      className="rounded-[24px] border border-line bg-bg p-4 text-ink shadow-[var(--lp-shadow-lg)] transition-colors duration-500 sm:p-5"
      style={{
        fontSize: `${scale}rem`,
        wordSpacing: dyslexia ? '0.16em' : undefined,
        lineHeight: dyslexia ? 1.95 : 1.55,
        fontFamily: dyslexia && lang === 'en' ? 'var(--mb-font-dyslexic)' : undefined,
      }}
    >
      <div className="rounded-[18px] border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-[2.4em] shrink-0 place-items-center rounded-full bg-info-soft text-info">
            <Moon aria-hidden className="size-[1.2em]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[1.05em] font-semibold">{L(COPY.access.previewTitle)}</span>
            <span className="block text-[0.85em] text-muted">{L(COPY.access.previewTime)}</span>
          </span>
        </div>
        <ul className="mt-3 space-y-2">
          {meds.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[12px] bg-surface-2 px-3 py-2">
              <svg viewBox="0 0 20 20" className="size-[1em] shrink-0" aria-hidden>
                <MiniGlyph type="rx" x={10} y={10} r={7} />
              </svg>
              <span lang="en" className="text-[0.95em] font-semibold">
                {m.brand}
              </span>
              <span lang="en" className="text-[0.85em] text-muted">
                {m.generic} {m.strength}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2 text-[0.85em] font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-danger/30 bg-danger-soft px-2.5 py-1 text-danger">
            <ArrowUp aria-hidden className="size-[1.1em]" strokeWidth={3} />
            <span lang="en">HbA1c</span> {formatNumber(8.1, lang)}% · {L(COPY.access.flagHigh)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-2.5 py-1 text-brand-strong">
            <CheckCircle2 aria-hidden className="size-[1.1em]" />
            <span lang="en">Creatinine</span> {formatNumber(1, lang, { minimumFractionDigits: 1 })} · {L(COPY.access.flagOk)}
          </span>
        </div>
      </div>
    </div>
  )
}

export function AccessShowcase() {
  const L = useLocalized()
  const lang = useLang()
  const settings = useSettings()
  const [theme, setTheme] = useState<ThemeId>('cvd-rg')
  const [scale, setScale] = useState(1.25)
  const [dyslexia, setDyslexia] = useState(false)
  const [applied, setApplied] = useState(false)
  const sizeId = useId()
  const dysId = useId()

  const apply = () => {
    settings.update({ theme, textScale: scale, dyslexia })
    setApplied(true)
    window.setTimeout(() => setApplied(false), 2400)
  }

  return (
    <section id="access" aria-labelledby="access-title" className="relative scroll-mt-24 px-4 py-24 sm:px-6 sm:py-28">
      <div className="mx-auto grid max-w-[76rem] items-start gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-28">
          <SectionHeading id="access-title" align="start" eyebrow={COPY.access.eyebrow} title={COPY.access.title} sub={COPY.access.sub} />
          <Reveal delay={0.1}>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {COPY.access.features.map((f) => (
                <li key={f.en} className="flex items-start gap-2.5 text-[0.98rem]">
                  <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
                    <Check aria-hidden className="size-3" strokeWidth={3.5} />
                  </span>
                  {L(f)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[48px] opacity-70 blur-3xl" style={{ background: 'radial-gradient(closest-side, var(--lp-glow-3), transparent)' }} />
          <div className="lp-glass rounded-[32px] p-4 sm:p-6">
            <fieldset>
              <legend className="text-[0.9rem] font-semibold">{L(COPY.access.theme)}</legend>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {THEMES.map((t) => (
                  <label
                    key={t}
                    className={cn(
                      'relative flex cursor-pointer flex-col gap-1.5 rounded-[16px] border p-2 transition-all has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                      theme === t ? 'border-[var(--lp-ink)] bg-[var(--lp-card-solid)] shadow-[var(--lp-shadow)]' : 'border-[var(--lp-line-strong)] hover:bg-[var(--lp-card-solid)]',
                    )}
                  >
                    <input type="radio" name="lp-theme" value={t} checked={theme === t} onChange={() => setTheme(t)} className="sr-only" />
                    <Swatch theme={t} />
                    <span className="flex items-center justify-between gap-1 px-0.5 text-[0.85rem] font-semibold leading-tight">
                      {L(COPY.access.themes[t])}
                      {theme === t ? <Check aria-hidden className="size-4 shrink-0" strokeWidth={3} /> : null}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <div>
                <label htmlFor={sizeId} className="flex justify-between text-[0.9rem] font-semibold">
                  {L(COPY.access.size)}
                  <span className="tabular text-[var(--lp-muted)]">{formatNumber(Math.round(scale * 100), lang)}%</span>
                </label>
                <input
                  id={sizeId}
                  type="range"
                  min={TEXT_SCALE_MIN}
                  max={TEXT_SCALE_MAX}
                  step={TEXT_SCALE_STEP}
                  value={scale}
                  aria-valuetext={`${formatNumber(Math.round(scale * 100), lang)}%`}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-[var(--mb-brand)]"
                />
              </div>
              <div className="flex items-center gap-3">
                <span id={dysId} className="text-[0.9rem] font-semibold">
                  {L(COPY.access.dyslexia)}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={dyslexia}
                  aria-labelledby={dysId}
                  onClick={() => setDyslexia((d) => !d)}
                  className={cn('relative h-8 w-14 shrink-0 rounded-full transition-colors', dyslexia ? 'bg-brand' : 'bg-muted')}
                >
                  <motion.span
                    className="absolute top-1 grid size-6 place-items-center rounded-full bg-white shadow"
                    animate={{ left: dyslexia ? 28 : 4 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  >
                    {dyslexia ? <Check aria-hidden className="size-3.5 text-brand" strokeWidth={3.5} /> : null}
                  </motion.span>
                </button>
              </div>
            </div>

            <p className="mt-6 mb-2 text-[0.8rem] font-semibold text-[var(--lp-muted)]">{L(COPY.access.preview)}</p>
            <motion.div layout transition={{ duration: 0.4 }}>
              <Preview theme={theme} scale={scale} dyslexia={dyslexia} />
            </motion.div>

            <button
              type="button"
              onClick={apply}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--lp-pill)] px-5 font-semibold text-[var(--lp-on-pill)] transition-transform hover:-translate-y-0.5"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={applied ? 'done' : 'apply'}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-center gap-2"
                >
                  {applied ? <Check aria-hidden className="size-4" strokeWidth={3} /> : null}
                  {applied ? L(COPY.access.applied) : L(COPY.access.apply)}
                </motion.span>
              </AnimatePresence>
            </button>
            <p className="sr-only" aria-live="polite">
              {applied ? L(COPY.access.applied) : ''}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
