import { Gift } from 'lucide-react'
import { Link } from 'react-router'
import { useDemoAccess } from '@/features/account/access'
import { useNow } from '@/hooks/useNow'
import { useLang, useLocalized } from '@/i18n/useLocalized'
import { formatDate } from '@/lib/format'
import { INVITE } from './copy'
import { INVITE_ZONE, proUntil } from './rules'
import { useInviteBook } from './store'

export function ProMembership({ onOpen }: { onOpen: () => void }) {
  const { book } = useInviteBook()
  const key = useDemoAccess((s) => s.accountKey)
  const now = useNow()
  const L = useLocalized()
  const lang = useLang()
  const until = book && proUntil(book.invitations, book.members[key]?.id)
  if (!until || until <= now.getTime()) return null
  const date = formatDate(new Date(until), lang, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: INVITE_ZONE,
  })
  return (
    <Link
      to="/invite"
      onClick={onOpen}
      className="mt-5 flex min-h-11 items-center gap-2 rounded-xl bg-accent-soft px-3 font-semibold text-accent-strong"
    >
      <Gift aria-hidden size={18} />
      {L(INVITE.active(date))}
    </Link>
  )
}
