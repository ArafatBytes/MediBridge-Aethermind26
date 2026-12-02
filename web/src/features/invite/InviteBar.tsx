import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Doel } from '@/components/brand/Doel'
import { useLocalized } from '@/i18n/useLocalized'
import { INVITE } from './copy'

export function InviteBar() {
  const L = useLocalized()
  return (
    <Link
      to="/invite"
      className="flex flex-wrap items-center gap-3 rounded-[24px] border-theme border-line bg-brand-soft px-4 py-3 text-brand-strong hover:shadow-2"
    >
      <Doel pose="welcome" size={58} />
      <span className="min-w-0 flex-[1_1_14rem] font-semibold">{L(INVITE.bar)}</span>
      <span className="inline-flex items-center gap-2 font-semibold underline underline-offset-4">
        {L(INVITE.barLink)} <ArrowRight aria-hidden size={18} />
      </span>
    </Link>
  )
}
