import { addDays, daysBetween, toISODate } from '@/lib/dates'
import { parseISODate } from '@/lib/format'
import type { BloodGroup, Donor } from './types'

/** Which donor groups can give red cells to each recipient group. */
const COMPATIBLE_DONORS: Record<BloodGroup, BloodGroup[]> = {
  'O-': ['O-'],
  'O+': ['O+', 'O-'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
}

/** The donor groups that can give to `recipient`: the exact row `rankDonors` filters by (SUP-06). */
export const compatibleGroups = (recipient: BloodGroup): BloodGroup[] => COMPATIBLE_DONORS[recipient]

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']

/** Gap between whole-blood donations. A starter rule, to be reviewed by the physician adviser. */
export const DONATION_GAP_DAYS = 120

export interface RankedDonor {
  donor: Donor
  eligible: boolean
  /** ISO date the donor can give again (BB-09). */
  eligibleOn: string
  /** Days until eligible; 0 when eligible now. */
  waitDays: number
  reliability: number
}

/**
 * Compatible donors ranked by eligibility, a verified blood group, distance
 * and reliability (BB-04, BB-05). The build phase moves this rule to the server.
 */
export function rankDonors(donors: Donor[], recipient: BloodGroup, todayISO: string): RankedDonor[] {
  const compatible = new Set(COMPATIBLE_DONORS[recipient])
  return donors
    .filter((d) => compatible.has(d.bloodGroup))
    .map((donor) => {
      const eligibleOn = toISODate(addDays(parseISODate(donor.lastDonation), DONATION_GAP_DAYS))
      const waitDays = Math.max(0, daysBetween(todayISO, eligibleOn))
      return {
        donor,
        eligible: waitDays === 0,
        eligibleOn,
        waitDays,
        reliability: donor.requests ? donor.responded / donor.requests : 0,
      }
    })
    .sort(
      (a, b) =>
        Number(b.eligible) - Number(a.eligible) ||
        Number(b.donor.verified) - Number(a.donor.verified) ||
        a.donor.distanceKm - b.donor.distanceKm ||
        b.reliability - a.reliability,
    )
}
