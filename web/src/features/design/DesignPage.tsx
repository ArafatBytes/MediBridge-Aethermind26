import { ArrowLeft, BadgeCheck, CircleCheck, Plus, ShieldCheck, TriangleAlert, Volume2 } from 'lucide-react'
import { useState } from 'react'
import { DoelControls } from '@/components/brand/doel/DoelControls'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BrandMark } from '@/components/brand/BrandMark'
import { DoelPerch, type DoelPose } from '@/components/brand/Doel'
import { LinkedArcGlyph, RecordGlyph, type RecordType } from '@/components/glyphs/RecordGlyph'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import {
  LanguageSwitch,
  MotionPicker,
  SettingSwitch,
  TextSizeControl,
  ThemePicker,
} from '@/features/accessibility/controls'
import { formatDate, formatNumber, formatTaka } from '@/lib/format'
import { useSettings } from '@/state/settings'

const SWATCHES = [
  { token: 'brand', key: 'brand' },
  { token: 'brand-soft', key: 'brandSoft' },
  { token: 'accent', key: 'accent' },
  { token: 'accent-soft', key: 'accentSoft' },
  { token: 'ink', key: 'ink' },
  { token: 'muted', key: 'muted' },
  { token: 'surface', key: 'surface' },
  { token: 'bg', key: 'bg' },
  { token: 'line', key: 'line' },
  { token: 'danger', key: 'danger' },
  { token: 'info', key: 'info' },
] as const

const POSES: DoelPose[] = ['welcome', 'idle', 'listening', 'speaking', 'happy', 'concerned']

const GLYPHS: { type: RecordType; key: 'rx' | 'lab' | 'stay' | 'vax' | 'visit'; suggested?: boolean }[] = [
  { type: 'rx', key: 'rx' },
  { type: 'lab', key: 'lab' },
  { type: 'stay', key: 'stay' },
  { type: 'vax', key: 'vax' },
  { type: 'visit', key: 'visit', suggested: true },
]

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-brand-strong">{title}</h2>
        {note && <p className="mt-1 max-w-prose text-muted">{note}</p>}
      </div>
      {children}
    </section>
  )
}

/** A miniature of Figure 1: nodes on an axis, with a dashed arc between linked records. */
function TimelineSample() {
  const nodes: { type: RecordType; x: number; selected?: boolean }[] = [
    { type: 'rx', x: 40 },
    { type: 'lab', x: 130 },
    { type: 'stay', x: 220 },
    { type: 'rx', x: 300 },
    { type: 'vax', x: 390 },
    { type: 'lab', x: 500, selected: true },
    { type: 'rx', x: 580 },
  ]
  return (
    <svg viewBox="0 0 620 120" className="h-auto w-full" aria-hidden>
      <line x1="16" y1="80" x2="604" y2="80" stroke="var(--mb-line)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M220 66 C 240 22, 280 22, 300 66" fill="none" stroke="var(--mb-linked)" strokeWidth="2" strokeDasharray="5 5" />
      <path d="M500 66 C 520 22, 560 22, 580 66" fill="none" stroke="var(--mb-linked)" strokeWidth="2" strokeDasharray="5 5" />
      {nodes.map((node, i) => (
        <svg key={i} x={node.x - 14} y={66} width={28} height={28} overflow="visible">
          <RecordGlyph type={node.type} size={28} halo selected={node.selected} />
        </svg>
      ))}
    </svg>
  )
}

export function DesignPage() {
  const { t } = useTranslation()
  const [pose, setPose] = useState<DoelPose>('welcome')
  const [playCount, setPlayCount] = useState(0)
  const { language, simpleMode, dyslexia, update } = useSettings()

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-line-soft bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
          <Link to="/" className="rounded-md">
            <BrandMark />
            <span className="sr-only">{t('notFound.home')}</span>
          </Link>
          <LanguageSwitch />
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
        <aside className="self-start lg:sticky lg:top-24">
          <Card className="space-y-5 p-5">
            <h2 className="text-lg font-bold text-brand-strong">{t('design.controls')}</h2>
            <ThemePicker showHints={false} />
            <TextSizeControl />
            <div className="divide-y divide-line-soft border-y border-line-soft">
              <SettingSwitch
                label={t('settings.simple.label')}
                hint={t('settings.simple.hint')}
                checked={simpleMode}
                onCheckedChange={(checked) => update({ simpleMode: checked })}
              />
              <SettingSwitch
                label={t('settings.dyslexia.label')}
                hint={t('settings.dyslexia.hint')}
                checked={dyslexia}
                onCheckedChange={(checked) => update({ dyslexia: checked })}
              />
            </div>
            <MotionPicker />
          </Card>
        </aside>

        <div className="min-w-0 space-y-12">
          <div>
            <p className="font-semibold text-accent-strong">{t('design.eyebrow')}</p>
            <h1 className="mt-1 font-display text-5xl font-extrabold text-brand-strong">{t('design.title')}</h1>
            <p className="mt-3 max-w-2xl text-lg text-muted">{t('design.subtitle')}</p>
          </div>

          <section id="doel" aria-labelledby="doel-title" className="doel-studio scroll-mt-24">
            <div className="doel-studio-stage">
              <DoelPerch pose={pose} revision={playCount} size={320} className="doel-studio-bird" />
            </div>
            <div className="doel-studio-tools">
              <h2 id="doel-title" className="lp-display lp-h3">{t('design.doel')}</h2>
              <p className="text-sm text-muted">{t('design.doelNote')}</p>
              <div className="doel-pose-picker" role="group" aria-label={t('design.doel')}>
                {POSES.map((option) => (
                  <button key={option} type="button" aria-pressed={pose === option} onClick={() => {
                    setPose(option)
                    setPlayCount((n) => n + 1)
                  }}>{t(`design.poses.${option}`)}</button>
                ))}
              </div>
              <DoelControls />
            </div>
          </section>

          <Section title={t('design.colours')} note={t('design.coloursNote')}>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,10rem),1fr))] gap-3">
              {SWATCHES.map(({ token, key }) => (
                <li key={token} className="overflow-hidden rounded-md border-theme border-line-soft bg-surface">
                  <div className="h-16 border-b border-line-soft" style={{ background: `var(--mb-${token})` }} />
                  <div className="px-3 py-2">
                    <p className="font-semibold leading-snug">{t(`design.tokens.${key}`)}</p>
                    <code className="text-xs text-muted" lang="en">
                      --mb-{token}
                    </code>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t('design.glyphs')} note={t('design.glyphsNote')}>
            <Card className="space-y-6 p-5">
              <ul className="flex flex-wrap gap-x-6 gap-y-3">
                {GLYPHS.map(({ type, key, suggested }) => (
                  <li key={type} className="flex items-center gap-2.5">
                    <RecordGlyph type={type} size={26} />
                    <span className="font-semibold">{t(`record.${key}`)}</span>
                    {suggested && <Chip className="text-xs">{t('design.suggested')}</Chip>}
                  </li>
                ))}
                <li className="flex items-center gap-2.5">
                  <LinkedArcGlyph size={30} />
                  <span className="font-semibold">{t('record.linked')}</span>
                </li>
              </ul>
              <div>
                <p className="mb-2 text-sm font-semibold text-muted">{t('design.onTimeline')}</p>
                <TimelineSample />
              </div>
              <p className="flex items-start gap-2 rounded-md bg-brand-soft p-3 text-sm text-brand-strong">
                <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
                {t('design.cvdNote')}
              </p>
            </Card>
          </Section>

          <Section title={t('design.type')}>
            <Card className="space-y-6 p-5">
              <div>
                <p className="text-sm font-semibold text-muted">
                  {t('design.typeDisplay')} · <span lang="en">Anek Bangla</span>
                </p>
                <p className="mt-1 font-display text-4xl font-bold leading-tight text-brand-strong" lang="bn">
                  আপনার পরিবারের স্বাস্থ্য, এক জায়গায়।
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-ink" lang="en">
                  One health timeline for the whole family.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted">
                  {t('design.typeBody')} · <span lang="en">Hind Siliguri</span>
                </p>
                <p className="mt-1 max-w-prose text-lg">{t('design.typeBodySample')}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted">{t('design.numbers')}</p>
                <p className="tabular mt-1 flex flex-wrap gap-x-6 gap-y-1 text-xl font-semibold">
                  <span>{formatNumber(1234567, language)}</span>
                  <span>{formatDate('2026-03-12', language, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  <span>{formatTaka(250, language)}</span>
                  <span>HbA1c {formatNumber(8.1, language)}%</span>
                </p>
              </div>
            </Card>
          </Section>

          <Section title={t('design.components')}>
            <Card className="space-y-5 p-5">
              <div className="flex flex-wrap gap-3">
                <Button>
                  <Plus aria-hidden />
                  {t('design.buttonPrimary')}
                </Button>
                <Button variant="secondary">
                  <Volume2 aria-hidden />
                  {t('design.buttonSecondary')}
                </Button>
                <Button variant="ghost">{t('design.buttonGhost')}</Button>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Chip tone="brand">
                  <BadgeCheck aria-hidden />
                  {t('design.chipVerified')}
                </Chip>
                <Chip tone="danger">
                  <TriangleAlert aria-hidden />
                  {t('design.chipAbove')}
                </Chip>
                <Chip>
                  <CircleCheck aria-hidden />
                  {t('design.chipNormal')}
                </Chip>
              </div>
            </Card>
          </Section>

          <Button variant="ghost" asChild>
            <Link to="/">
              <ArrowLeft aria-hidden />
              {t('notFound.home')}
            </Link>
          </Button>
        </div>
      </main>
    </div>
  )
}
