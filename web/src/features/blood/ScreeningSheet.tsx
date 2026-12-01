import { Check, Info } from 'lucide-react'
import { RadioGroup } from 'radix-ui'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { toast } from '@/components/ui/toast'
import type { Donor } from '@/data/types'
import { useBloodText } from './parts'
import { useBlood, type Answer } from './store'

type ScreenId = Donor['screening'][number]['id']

/**
 * The answer that needs no follow-up for each starter question. Only the
 * weight question is asked the other way round ("50 kg or more?").
 */
const NO_FOLLOW_UP: Record<ScreenId, Answer> = { fever: 'no', tattoo: 'no', weight: 'yes', infection: 'no', medicine: 'no' }
const other = (answer: Answer): Answer => (answer === 'yes' ? 'no' : 'yes')

function ScreeningForm({ donor, today, onDone }: { donor: Donor; today: string; onDone: () => void }) {
  const { t, num } = useBloodText()
  const [draft, setDraft] = useState(
    () => new Map(donor.screening.map(({ id, ok }) => [id, ok ? NO_FOLLOW_UP[id] : other(NO_FOLLOW_UP[id])])),
  )

  const save = () => {
    useBlood.getState().edit(donor.id, {
      screening: donor.screening.map(({ id }) => ({ id, ok: draft.get(id) === NO_FOLLOW_UP[id] })),
      screenedOn: today,
    })
    toast({ title: t('blood.screen.saveToast'), tone: 'success' })
    onDone()
  }

  return (
    <div className="space-y-4">
      <ol className="space-y-3">
        {donor.screening.map(({ id }, i) => (
          <li key={id} className="rounded-[18px] bg-surface-2 p-4">
            <p id={`bb-screen-${id}`} className="flex items-start gap-2.5 font-semibold leading-snug">
              <span aria-hidden className="tabular text-muted">
                {num(i + 1)}.
              </span>
              {t(`blood.screen.${id}.q`)}
            </p>
            {/* Both answers look the same when chosen: neither is "the right one". */}
            <RadioGroup.Root
              value={draft.get(id)}
              onValueChange={(answer) => setDraft((prev) => new Map(prev).set(id, answer as Answer))}
              aria-labelledby={`bb-screen-${id}`}
              className="mt-3 flex gap-2"
            >
              {(['yes', 'no'] as const).map((answer) => (
                <RadioGroup.Item
                  key={answer}
                  value={answer}
                  className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-theme border-[var(--lp-line-strong)] bg-surface px-4 font-semibold transition-colors data-[state=checked]:border-[var(--lp-pill)] data-[state=checked]:bg-[var(--lp-pill)] data-[state=checked]:text-[var(--lp-on-pill)]"
                >
                  <RadioGroup.Indicator>
                    <Check className="size-4" strokeWidth={3} aria-hidden />
                  </RadioGroup.Indicator>
                  {t(`blood.screen.${answer}`)}
                </RadioGroup.Item>
              ))}
            </RadioGroup.Root>
          </li>
        ))}
      </ol>
      <p className="flex items-start gap-2 rounded-md bg-accent-soft p-3 text-sm font-semibold text-accent-strong">
        <Info className="mt-0.5 size-[1.15em] shrink-0" aria-hidden />
        {t('blood.screen.starter')}
      </p>
      <Button className="w-full" size="lg" onClick={save}>
        <Check aria-hidden />
        {t('blood.screen.save')}
      </Button>
    </div>
  )
}

/** The donor's five screening answers as plain yes or no choices (SUP-08). Saving is simulated in the store. */
export function ScreeningSheet({
  donor,
  today,
  open,
  onOpenChange,
}: {
  donor: Donor
  today: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useBloodText()
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t('blood.screen.title')} description={t('blood.screen.sub')}>
      {/* The sheet's content mounts on opening, so the draft always starts from the saved answers. */}
      <ScreeningForm donor={donor} today={today} onDone={() => onOpenChange(false)} />
    </Sheet>
  )
}
