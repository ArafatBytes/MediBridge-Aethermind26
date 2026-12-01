import type { ComponentType } from 'react'
import { FollowUpLabScan, LabReportScan } from './LabReportScan'
import { PrescriptionScan } from './PrescriptionScan'
import { VaccineCardScan } from './VaccineCardScan'

/** Sample "photos" of the original paper, keyed by the record's scan id (TL-10). */
export const SCANS: Record<string, ComponentType<{ title: string }>> = {
  'rx-2026-04-02': PrescriptionScan,
  'lab-2026-03-12': LabReportScan,
  // The two papers offered on the Add-record screen (data/mock/samples.ts).
  'lab-followup': FollowUpLabScan,
  'vax-card': VaccineCardScan,
}
