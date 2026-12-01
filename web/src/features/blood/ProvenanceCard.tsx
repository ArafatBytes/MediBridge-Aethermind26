import { BadgeCheck, CalendarDays, CircleAlert, CircleCheck, ClipboardList, Droplet, EyeOff, HeartHandshake } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import type { Donor } from '@/data/types'
import { cn } from '@/lib/cn'
import { daysBetween } from '@/lib/dates'
import { DonorAvatar, GroupTile, SafetyNotes, useBloodText } from './parts'

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 py-3.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-surface-2 text-brand-strong [&_svg]:size-5">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-muted">{label}</p>
        <div className="mt-0.5">{children}</div>
      </div>
    </li>
  )
}

/** What a donor switched off stays private, and says so (BB-07). */
function Hidden() {
  const { t } = useBloodText()
  return (
    <p className="flex items-center gap-2 font-semibold text-muted">
      <EyeOff aria-hidden className="size-[1.15em] shrink-0" />
      {t('blood.prov.hidden')}
    </p>
  )
}

/**
 * The provenance card (BB-06): the answer to "where is this blood coming from?".
 * It shows only what the donor chose to share (BB-07) and carries the two
 * safeguards with it (BB-10, BB-11).
 */
export function ProvenanceCard({ donor, today }: { donor: Donor; today: string }) {
  const { t, num, longDate } = useBloodText()
  const shares = (key: Donor['shares'][number]) => donor.shares.includes(key)

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-[var(--lp-line)]">
        <Row icon={<Droplet aria-hidden />} label={t('blood.prov.group')}>
          {shares('group') ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <GroupTile group={donor.bloodGroup} />
              <div className="min-w-0 flex-[1_1_10rem]">
                <p className="font-semibold">{t(`blood.groupName.${donor.bloodGroup}`)}</p>
                <p className={cn('flex items-start gap-1.5 text-[0.92rem] font-semibold', donor.verified ? 'text-brand-strong' : 'text-accent-strong')}>
                  {donor.verified ? (
                    <BadgeCheck aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
                  ) : (
                    <CircleAlert aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
                  )}
                  {t(donor.verified ? 'blood.prov.groupVerified' : 'blood.prov.groupUnverified')}
                </p>
              </div>
            </div>
          ) : (
            <Hidden />
          )}
        </Row>
        <Row icon={<CalendarDays aria-hidden />} label={t('blood.prov.last')}>
          {shares('lastDonation') ? (
            <p className="font-semibold">
              <time dateTime={donor.lastDonation}>{longDate(donor.lastDonation)}</time>
              <span className="font-normal text-muted">
                {' '}
                · {t('blood.prov.daysAgo', { n: num(daysBetween(donor.lastDonation, today)) })}
              </span>
            </p>
          ) : (
            <Hidden />
          )}
        </Row>
        <Row icon={<HeartHandshake aria-hidden />} label={t('blood.prov.count')}>
          {shares('count') ? (
            <p className="lp-display text-[1.9rem] leading-none tabular">{t('blood.prov.countValue', { n: num(donor.donations) })}</p>
          ) : (
            <Hidden />
          )}
        </Row>
        <Row icon={<ClipboardList aria-hidden />} label={t('blood.prov.screening')}>
          {shares('screening') ? (
            <>
              <ul className="space-y-1.5">
                {donor.screening.map(({ id, ok }) => (
                  <li key={id} className="flex items-start gap-2 leading-snug">
                    {ok ? (
                      <CircleCheck aria-hidden className="mt-0.5 size-[1.15em] shrink-0 text-brand" />
                    ) : (
                      <CircleAlert aria-hidden className="mt-0.5 size-[1.15em] shrink-0 text-accent-strong" />
                    )}
                    {t(`blood.screen.${id}.${ok ? 'ok' : 'flag'}`)}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-muted">{t('blood.prov.screenedOn', { date: longDate(donor.screenedOn) })}</p>
            </>
          ) : (
            <Hidden />
          )}
        </Row>
      </ul>
      <SafetyNotes className="rounded-[16px] bg-surface-2 p-4" />
    </div>
  )
}

/** The card as a sheet, opened from a donor in the list. */
export function ProvenanceSheet({
  donor: next,
  today,
  onClose,
}: {
  donor: Donor | null
  today: string
  onClose: () => void
}) {
  const { t, L, km } = useBloodText()
  // The last donor stays on the panel while it slides away, so it does not empty mid-animation.
  const [donor, setDonor] = useState(next)
  if (next && next !== donor) setDonor(next)
  return (
    <Sheet
      open={next !== null}
      onOpenChange={(open) => !open && onClose()}
      title={t('blood.prov.title')}
      description={t('blood.prov.question')}
    >
      {donor && (
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <DonorAvatar donor={donor} size={52} />
            <div className="min-w-0">
              <h3 className="text-[1.2rem] font-semibold leading-snug">{L(donor.name)}</h3>
              <p className="text-sm text-muted">
                {L(donor.area)} · {t('blood.donor.away', { km: km(donor.distanceKm) })}
              </p>
            </div>
          </div>
          <ProvenanceCard donor={donor} today={today} />
          {/* A button at the end also lets keyboard users reach, and so scroll, the whole sheet. */}
          <Button variant="secondary" className="!mt-4 w-full" onClick={onClose}>
            {t('blood.ok')}
          </Button>
        </div>
      )}
    </Sheet>
  )
}
