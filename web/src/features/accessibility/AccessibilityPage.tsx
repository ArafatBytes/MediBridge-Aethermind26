import {
  ArrowRight,
  BookOpenText,
  CalendarClock,
  Check,
  CircleCheck,
  Clock,
  Download,
  Eye,
  Focus,
  Hand,
  Info,
  Keyboard,
  Languages,
  LayoutGrid,
  Maximize2,
  Mic,
  Play,
  RotateCcw,
  Shapes,
  ShieldCheck,
  Speech,
  Square,
  SunMoon,
  Target,
  Volume2,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { DoelPerch } from '@/components/brand/Doel'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { toast } from '@/components/ui/toast'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Preview } from '@/features/landing/AccessShowcase'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { useSettings } from '@/state/settings'
import { LanguageSwitch, MotionPicker, Segmented, SettingSwitch, TextSizeControl, THEME_KEY, ThemePicker, Toggle } from './controls'
import { FocusSounds } from './FocusSounds'
import { useSpeaker } from './listen'

const EASE = [0.22, 1, 0.36, 1] as const

function Rise({ i, children, className }: { i: number; children: ReactNode; className?: string }) {
  const reduced = useReducedMotionConfig()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ delay: i * 0.05, duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** One group of settings: an icon, a plain title and a line about who it helps (the AX table in FEATURES.md). */
function Section({
  id,
  icon,
  title,
  who,
  action,
  children,
}: {
  id: string
  icon: ReactNode
  title: ReactNode
  who: ReactNode
  /** A control that the title itself names, such as the section's own switch. */
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <Card className="p-5 sm:p-6">
      <section aria-labelledby={id}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center self-start rounded-[16px] bg-brand-soft text-brand-strong [&_svg]:size-6">
            {icon}
          </span>
          <div className="min-w-0 flex-[1_1_9rem]">
            <h2 id={id} className="lp-display lp-h3">
              {title}
            </h2>
            <p className="mt-1 text-muted">{who}</p>
          </div>
          {action ? <div className="ms-auto min-w-0">{action}</div> : null}
        </div>
        {children ? <div className="mt-6">{children}</div> : null}
      </section>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* Signature moment 9 · The same card twice, so every change shows side by side. */

function BeforeAfter() {
  const { t } = useTranslation()
  const language = useSettings((s) => s.language)
  const theme = useSettings((s) => s.theme)
  const textScale = useSettings((s) => s.textScale)
  const simpleMode = useSettings((s) => s.simpleMode)
  const dyslexia = useSettings((s) => s.dyslexia)
  // A phone has room for one card at a time; wider screens show both.
  const [shown, setShown] = useState<'standard' | 'yours'>('yours')
  const pinned = useMediaQuery('(min-width: 80rem)')
  // The page's own text already follows the settings, so the Standard card divides that back out.
  const pageScale = textScale * (simpleMode ? 1.125 : 1)
  const changed = [
    theme !== 'default' && t(`settings.theme.${THEME_KEY[theme]}`),
    textScale !== 1 && `${t('settings.textSize.label')} ${formatNumber(Math.round(textScale * 100), language)}%`,
    simpleMode && t('settings.simple.label'),
    dyslexia && t('settings.dyslexia.label'),
  ].filter(Boolean)

  return (
    <section
      aria-labelledby="ax-preview"
      // Pinned beside the settings on desktop. In a short window it scrolls on its own, so the keyboard must reach it
      // (WCAG 2.1.1, axe scrollable-region-focusable).
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={pinned ? 0 : undefined}
      className="lp-glass rounded-[28px] p-4 sm:p-5 xl:max-h-[calc(100dvh-104px)] xl:overflow-y-auto xl:p-4"
    >
      <h2 id="ax-preview" className="lp-eyebrow">
        {t('access.preview.title')}
      </h2>
      <p className="mt-1 text-sm text-muted">{t('access.preview.hint')}</p>
      <Segmented
        className="mt-3 sm:hidden"
        value={shown}
        onChange={setShown}
        options={[
          { value: 'standard', label: t('access.preview.standard') },
          { value: 'yours', label: t('access.preview.yours') },
        ]}
        aria-label={t('access.preview.choose')}
      />
      <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] items-start gap-3">
        <figure className={cn('min-w-0', shown !== 'standard' && 'max-sm:hidden')}>
          <figcaption className="mb-1.5 text-sm font-semibold text-muted max-sm:sr-only">{t('access.preview.standard')}</figcaption>
          <div className="ax-preview ax-standard">
            <Preview theme="default" scale={1 / pageScale} dyslexia={false} />
          </div>
        </figure>
        <figure className={cn('min-w-0', shown !== 'yours' && 'max-sm:hidden')}>
          <figcaption className="mb-1.5 text-sm font-semibold max-sm:sr-only">{t('access.preview.yours')}</figcaption>
          <div className="ax-preview">
            <Preview theme={theme} scale={1} dyslexia={dyslexia} />
          </div>
        </figure>
      </div>
      <p aria-live="polite" className="mt-3 text-sm text-muted">
        {changed.length > 0 ? t('access.preview.changed', { list: changed.join(', ') }) : t('access.preview.same')}
      </p>
    </section>
  )
}

/* ------------------------------------------------------------------ */

const SIMPLE_CHANGES = [
  { key: 'buttons', Icon: Maximize2 },
  { key: 'oneTask', Icon: Target },
  { key: 'tiles', Icon: LayoutGrid },
  { key: 'listen', Icon: Volume2 },
] as const

/** AX-06 · Read-aloud, honest about the voice it will use (EX-06). */
function Listening() {
  const { t } = useTranslation()
  const readAloud = useSettings((s) => s.readAloud)
  const simpleMode = useSettings((s) => s.simpleMode)
  const update = useSettings((s) => s.update)
  const { voice, speaking, say, stop } = useSpeaker()

  const tryIt = () => {
    if (speaking) stop()
    else if (voice) say([t('access.listen.sample')])
    else toast({ title: t('access.listen.noVoiceTitle'), description: t('access.listen.noVoiceBody') })
  }

  return (
    <Section id="ax-listen" icon={<Volume2 />} title={t('access.listen.title')} who={t('access.listen.who')}>
      <SettingSwitch
        label={t('access.listen.switch')}
        hint={simpleMode ? t('access.listen.switchSimple') : t('access.listen.switchHint')}
        // Simple Mode always brings the Listen button with it (AX-05).
        checked={readAloud || simpleMode}
        disabled={simpleMode}
        onCheckedChange={(checked) => update({ readAloud: checked })}
      />
      <div className="mt-3 rounded-[20px] bg-surface-2 p-4">
        <p className="flex items-start gap-2.5 font-semibold leading-snug">
          {voice ? (
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
          ) : (
            <Info className="mt-0.5 size-5 shrink-0 text-accent-strong" aria-hidden />
          )}
          {voice ? (
            <span className="min-w-0">
              {t('access.listen.voice')} <span lang="en">{voice.name}</span>
            </span>
          ) : (
            t('access.listen.voiceNone')
          )}
        </p>
        {voice ? null : <p className="mt-1.5 text-sm text-muted">{t('access.listen.voiceNoneTip')}</p>}
        <p className="mt-1.5 text-sm text-muted">{t('access.listen.honest')}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-[var(--lp-line)] pt-4">
          <div className="min-w-0 flex-[1_1_14rem]">
            <p className="lp-eyebrow">{t('access.listen.sampleLabel')}</p>
            <p className="mt-0.5">{t('access.listen.sample')}</p>
          </div>
          <DoelPerch pose={speaking ? 'speaking' : 'listening'} repeat={speaking} size={96} />
          <Button variant="secondary" onClick={tryIt}>
            {speaking ? <Square aria-hidden /> : <Play aria-hidden />}
            {speaking ? t('access.listen.stop') : t('access.listen.try')}
          </Button>
        </div>
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------ */
/* What needs no switch, and what is honestly not here yet: plain lists, with an icon and words for the status. */

interface Feature {
  Icon: LucideIcon
  title: ReactNode
  who: string
}

function FeatureList({ items, status }: { items: Feature[]; status: ReactNode }) {
  return (
    <ul className="divide-y divide-[var(--lp-line)]">
      {items.map(({ Icon, title, who }) => (
        <li key={who} className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-surface-2 text-brand-strong">
            <Icon className="size-5" aria-hidden />
          </span>
          {/* At large text the status drops under the words it belongs to. */}
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
            <div className="min-w-0 flex-[1_1_12rem]">
              <p className="font-semibold leading-snug">{title}</p>
              <p className="text-sm text-muted">{who}</p>
            </div>
            {status}
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Screen 5 · The accessibility panel as a full page (AX-01–18, Phase 1 step 8). */
export function AccessibilityPage() {
  const { t } = useTranslation()
  const simpleMode = useSettings((s) => s.simpleMode)
  const dyslexia = useSettings((s) => s.dyslexia)
  const focusMode = useSettings((s) => s.focusMode)
  const update = useSettings((s) => s.update)
  const reset = useSettings((s) => s.reset)

  const builtIn: Feature[] = [
    { Icon: Shapes, title: t('access.builtIn.shapes'), who: t('access.builtIn.shapesWho') },
    { Icon: SunMoon, title: t('access.builtIn.pictures'), who: t('access.builtIn.picturesWho') },
    { Icon: Speech, title: t('access.builtIn.labels'), who: t('access.builtIn.labelsWho') },
    { Icon: Keyboard, title: t('access.builtIn.keyboard'), who: t('access.builtIn.keyboardWho') },
    {
      Icon: ShieldCheck,
      title: (
        <>
          <span lang="en">{t('access.builtIn.wcagName')}</span> {t('access.builtIn.wcag')}
        </>
      ),
      who: t('access.builtIn.wcagWho'),
    },
  ]
  const coming: Feature[] = [
    { Icon: Mic, title: t('access.coming.voiceInput'), who: t('access.coming.voiceInputWho') },
    { Icon: Download, title: t('access.coming.offline'), who: t('access.coming.offlineWho') },
  ]

  return (
    <div className="space-y-8">
      <Rise i={0}>
        <PageHeader
          // One long word ("Accessibility") may break at 200% text instead of running off a small screen.
          eyebrow={<span className="min-w-0 [overflow-wrap:anywhere]">{t('access.eyebrow')}</span>}
          title={
            <>
              {t('access.heading')} <em className="lp-italic">{t('access.headingEm')}</em>
            </>
          }
          sub={t('access.sub')}
        />
      </Rise>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        {/* First in the page so phones show it above the settings; on desktop it stays in view on the right. */}
        <Rise i={1} className="min-w-0 xl:sticky xl:top-[88px] xl:order-2">
          <BeforeAfter />
        </Rise>

        <div className="min-w-0 space-y-4">
          {/* AX-01, AX-03, AX-04, AX-11 */}
          <Rise i={2}>
            <Section id="ax-seeing" icon={<Eye />} title={t('access.seeing.title')} who={t('access.seeing.who')}>
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="font-semibold">{t('settings.theme.label')}</p>
                  {/* Two to a row on a phone and never more than three, so the six themes always sit in tidy rows. */}
                  <ThemePicker className="grid-cols-[repeat(auto-fill,minmax(min(100%,max(8.25rem,30%)),1fr))]" />
                </div>
                <TextSizeControl />
                <div className="border-t border-[var(--lp-line)] pt-3">
                  <SettingSwitch
                    icon={<BookOpenText />}
                    label={t('settings.dyslexia.label')}
                    hint={t('settings.dyslexia.hint')}
                    checked={dyslexia}
                    onCheckedChange={(checked) => update({ dyslexia: checked })}
                  />
                </div>
              </div>
            </Section>
          </Rise>

          {/* AX-05. The four-tile Home is its own screen; this card says honestly what changes. */}
          <Rise i={3}>
            <Section
              id="ax-simple"
              icon={<Hand />}
              title={t('settings.simple.label')}
              who={t('access.simple.who')}
              action={<Toggle checked={simpleMode} onCheckedChange={(checked) => update({ simpleMode: checked })} aria-labelledby="ax-simple" />}
            >
              <p className="lp-eyebrow">{t('access.simple.changes')}</p>
              <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-2">
                {SIMPLE_CHANGES.map(({ key, Icon }) => (
                  <li key={key} className="flex items-center gap-3 rounded-[16px] bg-surface-2 px-3 py-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-surface text-brand-strong">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 font-medium leading-snug">{t(`access.simple.${key}`)}</span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="secondary" size="sm" className="mt-4">
                <Link to="/home">
                  {t('access.simple.seeHome')}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            </Section>
          </Rise>

          <Rise i={4}>
            <Listening />
          </Rise>

          {/* AX-09, AX-10 */}
          <Rise i={5}>
            <Section id="ax-focus" icon={<Focus />} title={t('access.focus.title')} who={t('access.focus.who')}>
              <SettingSwitch
                label={t('shell.focusMode')}
                hint={t('shell.focusModeHint')}
                checked={focusMode}
                onCheckedChange={(checked) => update({ focusMode: checked })}
              />
              <div className="mt-3 border-t border-[var(--lp-line)] pt-5">
                <FocusSounds />
              </div>
            </Section>
          </Rise>

          {/* AX-12 */}
          <Rise i={6}>
            <Section
              id="ax-motion"
              icon={<Wind />}
              title={t('access.motion.title')}
              who={t('access.motion.who')}
              action={<MotionPicker labelledBy="ax-motion" />}
            >
              <p className="text-sm text-muted">{t('access.motion.hint')}</p>
            </Section>
          </Rise>

          <Rise i={7}>
            <Section
              id="ax-language"
              icon={<Languages />}
              title={t('settings.language.label')}
              who={t('access.language.who')}
              action={<LanguageSwitch />}
            />
          </Rise>

          {/* AX-02, AX-08, AX-13, AX-14, AX-15 */}
          <Rise i={8}>
            <Section id="ax-built-in" icon={<ShieldCheck />} title={t('access.builtIn.title')} who={t('access.builtIn.sub')}>
              <FeatureList
                items={builtIn}
                status={
                  <Chip tone="brand">
                    <Check aria-hidden strokeWidth={3} />
                    {t('access.builtIn.status')}
                  </Chip>
                }
              />
            </Section>
          </Rise>

          {/* AX-07, AX-16, AX-17: not built yet, and shown as such. */}
          <Rise i={9}>
            <Section id="ax-coming" icon={<CalendarClock />} title={t('access.coming.title')} who={t('access.coming.sub')}>
              <FeatureList
                items={coming}
                status={
                  <Chip className="border-dashed">
                    <Clock aria-hidden />
                    {t('access.coming.status')}
                  </Chip>
                }
              />
            </Section>
          </Rise>

          <Rise i={10}>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border-theme border-dashed border-[var(--lp-line-strong)] p-5 sm:p-6">
              <div className="min-w-0 flex-[1_1_14rem]">
                <h2 id="ax-reset" className="text-[1.05rem] font-semibold leading-snug">
                  {t('access.reset.title')}
                </h2>
                <p className="mt-0.5 text-sm text-muted">{t('access.reset.hint')}</p>
              </div>
              <Button
                variant="secondary"
                className="max-w-full [overflow-wrap:anywhere]"
                aria-describedby="ax-reset"
                onClick={() => {
                  reset()
                  toast({ title: t('access.reset.done'), tone: 'success' })
                }}
              >
                <RotateCcw aria-hidden />
                {t('common.reset')}
              </Button>
            </div>
          </Rise>
        </div>
      </div>
    </div>
  )
}
