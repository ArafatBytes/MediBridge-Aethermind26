import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js'
import { senderOf, validCode } from './links'
import { findOrganization } from './organizations'

export const MONTHLY_INVITES = 5
export const PRO_WEEK = 7 * 24 * 60 * 60 * 1000
export const INVITE_ZONE = 'Asia/Dhaka'
export const GOOGLE_DEMO = 'google'
const dhakaMonth = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', timeZone: INVITE_ZONE })
const idPattern = /^[a-f0-9]{24}$/

export interface Member {
  id: string
  selfTag: string
  registeredVia?: string
  referralTag?: string
  joinedAt?: number
  organizationId?: string
}
export interface Invitation {
  code: string
  owner: string
  createdAt: number
  claimedBy?: string
  awardedAt?: number
}
export interface InviteBook {
  salt: string
  members: Record<string, Member>
  invitations: Invitation[]
}

const newId = () => bytesToHex(crypto.getRandomValues(new Uint8Array(12)))
export const emptyBook = (): InviteBook => ({ salt: newId(), members: {}, invitations: [] })
export const monthOf = (time: number) => dhakaMonth.format(time)
export function nextInviteMonth(now: number) {
  const parts = dhakaMonth.formatToParts(now)
  const year = Number(parts.find((p) => p.type === 'year')?.value)
  const month = Number(parts.find((p) => p.type === 'month')?.value)
  return new Date(Date.UTC(year, month, 1, 12))
}

const digest = (value: string) => bytesToHex(sha256(utf8ToBytes(value)))

export function memberKey(book: InviteBook, email?: string) {
  const normalized = email?.trim().toLowerCase()
  return normalized ? digest(book.salt + normalized) : GOOGLE_DEMO
}

export function registerMember(book: InviteBook, email?: string, referral?: string) {
  const key = memberKey(book, email)
  if (!book.members[key]) {
    const id = newId()
    const normalized = email?.trim().toLowerCase()
    // Scope the anonymous claim to one sender. The same email on two devices can only credit them once.
    const tag = (sender: string) => digest(sender + ':' + (normalized ?? id)).slice(0, 24)
    const member: Member = { id, selfTag: tag(id) }
    if (referral && validCode(referral)) {
      member.registeredVia = referral
      member.referralTag = tag(senderOf(referral))
    }
    book.members[key] = member
  }
  return key
}

function accountMember(book: InviteBook, key: string) {
  // An older signed-in tab can enter the feature before its first account lookup.
  const member = book.members[key] ?? (key === GOOGLE_DEMO ? book.members[registerMember(book)] : undefined)
  if (!member) throw new Error('Missing demo account')
  return member
}

export function activateOrganizationPro(book: InviteBook, key: string, organizationId: string) {
  if (!findOrganization(organizationId)) throw new Error('Unknown demo organization')
  accountMember(book, key).organizationId = organizationId
}

export function issueInvite(book: InviteBook, key: string, now: number) {
  const member = accountMember(book, key)
  const used = book.invitations.filter((i) => i.owner === member.id && monthOf(i.createdAt) === monthOf(now)).length
  if (used >= MONTHLY_INVITES) return null
  const invite: Invitation = { owner: member.id, createdAt: now, code: member.id + '.' + newId() }
  book.invitations.push(invite)
  return invite.code
}

export function proUntil(invitations: Invitation[], owner?: string) {
  const awards = invitations
    .filter((i) => i.owner === owner && i.awardedAt !== undefined)
    .map((i) => i.awardedAt!)
    .sort((a, b) => a - b)
  return awards.reduce((until, award) => Math.max(until, award) + PRO_WEEK, 0)
}

export type RewardResult = 'credited' | 'already' | 'ineligible'
function credit(book: InviteBook, invite: Invitation, recipient: string, now: number): RewardResult {
  if (invite.claimedBy === recipient) return 'already'
  const owner = Object.values(book.members).find((m) => m.id === invite.owner)
  if (
    !owner ||
    owner.selfTag === recipient ||
    invite.claimedBy ||
    book.invitations.some((i) => i.claimedBy === recipient)
  )
    return 'ineligible'
  invite.claimedBy = recipient
  invite.awardedAt = now
  return 'credited'
}

/** Consent is a separate action after registration. Only its original referral can qualify. */
export function joinNetwork(book: InviteBook, key: string, code: string, now: number) {
  const member = book.members[key]
  if (!member?.referralTag || member.registeredVia !== code || member.id === senderOf(code)) return 'ineligible'
  const invite = book.invitations.find((i) => i.code === code)
  if (!invite && Object.values(book.members).some((m) => m.id === senderOf(code))) return 'ineligible'
  if (invite && credit(book, invite, member.referralTag, now) === 'ineligible') return 'ineligible'
  member.joinedAt ??= now
  return invite ? 'credited' : 'confirmation'
}

/** Cross-device demo: apply a friend's confirmation only to a pending link this account issued. */
export function applyConfirmation(book: InviteBook, key: string, receipt: string, now: number): RewardResult {
  const [owner, ticket, recipient, ...rest] = receipt.split('.')
  const code = owner + '.' + ticket
  if (rest.length || !validCode(code) || !idPattern.test(recipient ?? '') || book.members[key]?.id !== owner)
    return 'ineligible'
  const localMember = Object.values(book.members).find((m) => m.referralTag === recipient)
  if (localMember && (localMember.registeredVia !== code || localMember.joinedAt === undefined)) return 'ineligible'
  const invite = book.invitations.find((i) => i.code === code && i.owner === owner)
  return invite ? credit(book, invite, recipient, now) : 'ineligible'
}
