import { addDays, toISODate } from '@/lib/dates'
import { parseISODate } from '@/lib/format'
import { DEFAULT_PURPOSE, PURPOSES, type Purpose } from './buildPack'

/** How long a shared link stays open, in days (BP-05). */
export const EXPIRY_DAYS = { day: 1, week: 7, month: 30 } as const
export type ExpiryId = keyof typeof EXPIRY_DAYS
export const DEFAULT_EXPIRY: ExpiryId = 'week'

/*
 * The sample links of this prototype are "demo-" plus the person's id, with
 * the last day of the link and the purpose in the query. Nothing is stored
 * anywhere, so the link has to carry all that the doctor's view needs. A real
 * link holds a random token that the server looks up, expires and can switch
 * off (BP-04, BP-05).
 * The brief named only demo-nasima and demo-abba. Any person with records is
 * accepted instead, because the family can share the pack of every member who
 * has records, and each of those QR codes has to open.
 */
const SAMPLE = 'demo-'

export function sharePath(personId: string, purpose: Purpose, until: Date) {
  const query = new URLSearchParams({ until: toISODate(until) })
  if (purpose !== DEFAULT_PURPOSE) query.set('for', purpose)
  return `/share/${SAMPLE}${personId}?${query}`
}

/** Whose pack a link opens, what it is for and until when; an unknown token gives no person. */
export function readShare(token: string, query: URLSearchParams, now: Date) {
  const until = query.get('until') ?? ''
  return {
    personId: token.startsWith(SAMPLE) ? token.slice(SAMPLE.length) : '',
    purpose: PURPOSES.find((p) => p === query.get('for')) ?? DEFAULT_PURPOSE,
    // A link without a readable date (typed by hand, or cut short) shows the usual week.
    until: /^\d{4}-\d{2}-\d{2}$/.test(until) ? parseISODate(until) : addDays(now, EXPIRY_DAYS[DEFAULT_EXPIRY]),
  }
}
