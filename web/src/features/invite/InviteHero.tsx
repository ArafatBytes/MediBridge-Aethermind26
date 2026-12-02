import { Droplet, HeartHandshake, UsersRound } from 'lucide-react'
import { DoelPerch } from '@/components/brand/Doel'
import { useLocalized } from '@/i18n/useLocalized'
import { INVITE } from './copy'
import './invite.css'

export function InviteHero({ title, message, happy = false }: { title: string; message: string; happy?: boolean }) {
  const L = useLocalized()
  return (
    <header className="invite-hero">
      <div className="invite-hero-copy">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-brand-strong">
          <Droplet aria-hidden size={18} />
          {L(INVITE.from)}
        </p>
        <h1 className="lp-display lp-title mt-3">{title}</h1>
        <p className="mt-3 max-w-[48ch] text-muted">{message}</p>
      </div>
      <div className="invite-art">
        <span aria-hidden className="invite-orbit">
          <UsersRound />
          <HeartHandshake />
        </span>
        <DoelPerch pose={happy ? 'happy' : 'welcome'} size={230} className="invite-bird" />
      </div>
    </header>
  )
}
