import {
  BadgeCheck,
  Check,
  CircleAlert,
  CircleCheck,
  CircleSlash,
  Clock,
  History,
  IdCard,
  MapPin,
  MessagesSquare,
  Phone,
  Users,
} from 'lucide-react'
import { motion, useReducedMotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { toast } from '@/components/ui/toast'
import type { RankedDonor } from '@/data/blood'
import type { BloodGroup } from '@/data/types'
import { cn } from '@/lib/cn'
import { daysBetween } from '@/lib/dates'
import { DonorAvatar, GroupSentence, GroupTile, groupText, useBloodText } from './parts'

/** Where a donor stands once the family has pressed "Send". */
export type AskStatus = 'sent' | 'yes' | 'no' | 'skipped'

const STATUS = {
  sent: { Icon: Clock, cls: 'bg-accent-soft text-accent-strong', key: 'blood.donor.sent' },
  yes: { Icon: CircleCheck, cls: 'bg-brand-soft text-brand-strong', key: 'blood.donor.yes' },
  no: { Icon: CircleSlash, cls: 'bg-surface-2 text-ink ring-1 ring-[var(--lp-line-strong)]', key: 'blood.donor.no' },
} as const

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2 leading-snug">
      <span className="mt-0.5 shrink-0 text-muted [&_svg]:size-[1.15em]">{icon}</span>
      <span className="min-w-0">{children}</span>
    </li>
  )
}

/** Opens the provenance card. The donor's name is added for screen readers, after the visible words. */
function CardButton({ name, onClick }: { name: string; onClick: () => void }) {
  const { t } = useBloodText()
  return (
    <Button variant="secondary" size="sm" onClick={onClick} aria-haspopup="dialog">
      <IdCard aria-hidden />
      {t('blood.donor.card')}
      <span className="sr-only">: {name}</span>
    </Button>
  )
}

/** A donor who can give now (BB-04–07): who they are, why they match, and how reliable they have been. */
export function DonorCard({
  ranked: { donor },
  rank,
  index,
  needed,
  today,
  status,
  asked,
  onAsk,
  onCard,
}: {
  ranked: RankedDonor
  /** Place in the list, matching the number on the picture. */
  rank: number
  index: number
  needed: BloodGroup
  today: string
  /** Set once the request has been sent. */
  status?: AskStatus
  asked: boolean
  onAsk: (asked: boolean) => void
  onCard: () => void
}) {
  const { t, L, num, km } = useBloodText()
  const reduced = useReducedMotionConfig()
  const name = L(donor.name)
  const showsGroup = donor.shares.includes('group')

  return (
    <motion.li
      // The cards fan in like a dealt hand, one after another.
      initial={reduced ? false : { opacity: 0, y: 26, rotate: index % 2 ? 1.8 : -1.8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, delay: Math.min(index, 5) * 0.09 }}
    >
      <Card className="p-4 sm:p-5">
        {/* With large text the group tile wraps below, so the name keeps whole words (WCAG 1.4.10). */}
        <div className="flex flex-wrap items-start gap-3">
          <span className="relative shrink-0">
            <DonorAvatar donor={donor} size={52} />
            <span
              aria-hidden
              className="absolute -left-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-brand text-[0.78rem] font-bold leading-none text-on-brand ring-2 ring-surface tabular"
            >
              {num(rank)}
            </span>
          </span>
          <div className="min-w-[min(100%,9rem)] flex-1">
            <h4 className="text-[1.15rem] font-semibold leading-snug [overflow-wrap:break-word]">{name}</h4>
            <p className="flex items-start gap-1.5 text-sm text-muted">
              <MapPin aria-hidden className="mt-0.5 size-[1.1em] shrink-0" />
              <span className="min-w-0">
                {t('blood.donor.away', { km: km(donor.distanceKm) })} · {L(donor.area)}
              </span>
            </p>
          </div>
          {showsGroup && <GroupTile group={donor.bloodGroup} />}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {/* What the donor keeps private stays private here too (BB-07). */}
          {showsGroup && (
            <Chip tone={donor.verified ? 'brand' : 'accent'}>
              {donor.verified ? <BadgeCheck aria-hidden /> : <CircleAlert aria-hidden />}
              {t(donor.verified ? 'blood.donor.verified' : 'blood.donor.unverified')}
            </Chip>
          )}
          <Chip>
            {!showsGroup
              ? t('blood.donor.groupHidden')
              : donor.bloodGroup === needed
                ? t('blood.donor.sameGroup')
                : (
                  // One span, so the chip's flex gap does not open up around the groups.
                  <span>
                    <GroupSentence k="blood.donor.canGive" values={{ from: groupText(donor.bloodGroup), to: groupText(needed) }} />
                  </span>
                )}
          </Chip>
        </div>

        <ul className="mt-3 grid gap-x-5 gap-y-1.5 text-[0.95rem] sm:grid-cols-2">
          <Fact icon={<History aria-hidden />}>
            {donor.shares.includes('lastDonation')
              ? t('blood.donor.gave', { n: num(daysBetween(donor.lastDonation, today)) })
              : t('blood.donor.gaveHidden')}
          </Fact>
          <Fact icon={<MessagesSquare aria-hidden />}>
            {t('blood.donor.reliability', { n: num(donor.responded), total: num(donor.requests) })}
          </Fact>
          {donor.affiliation && <Fact icon={<Users aria-hidden />}>{L(donor.affiliation)}</Fact>}
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-[var(--lp-line)] pt-4">
          {status === undefined ? (
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[12px] font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
              <input type="checkbox" className="sr-only" checked={asked} onChange={(e) => onAsk(e.target.checked)} />
              <span
                aria-hidden
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-[9px] border-2 transition-colors',
                  asked ? 'border-brand bg-brand text-on-brand' : 'border-[var(--lp-line-strong)] bg-surface',
                )}
              >
                {asked ? <Check className="size-4" strokeWidth={3} /> : null}
              </span>
              <span>
                {t('blood.donor.ask')}
                <span className="sr-only">: {name}</span>
              </span>
            </label>
          ) : status === 'skipped' ? (
            <p className="text-sm text-muted">{t('blood.donor.notAsked')}</p>
          ) : (
            <p className={cn('inline-flex items-start gap-2 rounded-[16px] px-3 py-1.5 text-[0.95rem] font-semibold leading-snug', STATUS[status].cls)}>
              <StatusIcon status={status} />
              {/* A first name is enough here: "Nabila can donate". */}
              {t(STATUS[status].key, { name: name.split(' ')[0] })}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => toast({ title: t('blood.donor.callToast'), tone: 'neutral' })}>
              <Phone aria-hidden />
              {t('blood.donor.call')}
              <span className="sr-only">: {name}</span>
            </Button>
            <CardButton name={name} onClick={onCard} />
          </div>
        </div>
      </Card>
    </motion.li>
  )
}

function StatusIcon({ status }: { status: keyof typeof STATUS }) {
  const { Icon } = STATUS[status]
  return <Icon aria-hidden className="mt-0.5 size-[1.15em] shrink-0" />
}

/** A compatible donor who gave too recently, with the day they can give again (BB-09). */
export function WaitingDonor({ ranked: { donor, waitDays, eligibleOn }, onCard }: { ranked: RankedDonor; onCard: () => void }) {
  const { t, L, num, longDate } = useBloodText()
  const name = L(donor.name)
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-[20px] border-theme border-dashed border-[var(--lp-line-strong)] bg-surface p-3 sm:p-4">
      <DonorAvatar donor={donor} size={44} />
      <div className="min-w-0 flex-[1_1_13rem]">
        <h4 className="font-semibold leading-snug">
          {name}
          {donor.shares.includes('group') && (
            <span lang="en" className="font-normal text-muted tabular">
              {' '}
              · {groupText(donor.bloodGroup)}
            </span>
          )}
        </h4>
        <p className="flex items-start gap-1.5 text-[0.92rem] leading-snug text-muted">
          <Clock aria-hidden className="mt-0.5 size-[1.1em] shrink-0" />
          <span className="min-w-0">
            <span className="font-semibold text-ink">{t('blood.donor.again', { n: num(waitDays) })}</span> ·{' '}
            {t('blood.donor.againDate', { date: longDate(eligibleOn) })}
          </span>
        </p>
      </div>
      <CardButton name={name} onClick={onCard} />
    </li>
  )
}
