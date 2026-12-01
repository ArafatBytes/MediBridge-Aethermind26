import { SAMPLES } from '@/data/mock/samples'
import { BANGLA_FONT, INK, INK_SOFT, Paper, PRINT_FONT, Signature } from './Paper'

/** How this lab prints each test: its own name for it, the unit and the reference column. */
const TESTS = {
  hba1c: { test: 'HbA1c', unit: '%', ref: '< 7.0 (diabetic target)' },
  fbs: { test: 'Fasting Plasma Glucose', unit: 'mmol/L', ref: '4.4 – 7.2' },
  creatinine: { test: 'Serum Creatinine', unit: 'mg/dL', ref: '0.7 – 1.3' },
  ldl: { test: 'LDL Cholesterol', unit: 'mmol/L', ref: '< 2.6' },
}

interface PrintedResult {
  id: keyof typeof TESTS
  result: string
  high: boolean
}

interface LabReportProps {
  title: string
  /** The day the sample was taken, `YYYY-MM-DD`; printed as DD/MM/YYYY. */
  sampleDate: string
  labId: string
  results: PrintedResult[]
  /** Prints the date faintly: the reason the reader asks the person to check it (plan §5.8). */
  faintDate?: boolean
}

/** A printed biochemistry report from the invented diagnostic centre. */
function LabReport({ title, sampleDate, labId, results, faintDate = false }: LabReportProps) {
  return (
    <Paper title={title}>
      <g style={{ fontFamily: PRINT_FONT }} fill={INK}>
        {/* letterhead */}
        <rect x="36" y="36" width="54" height="54" rx="10" fill="#d97706" />
        <path d="M50 72 L63 50 L76 72 Z" fill="#fffdf7" />
        <text x="104" y="60" style={{ fontSize: 24, fontWeight: 700, letterSpacing: 1 }} fill="#7c2d12">
          TEESTA DIAGNOSTIC CENTRE
        </text>
        <text x="104" y="84" style={{ fontSize: 15, fontFamily: BANGLA_FONT }} fill={INK_SOFT}>
          তিস্তা ডায়াগনস্টিক সেন্টার · রংপুর
        </text>
        <rect x="36" y="108" width="528" height="34" fill="#0f766e" />
        <text x="300" y="131" textAnchor="middle" style={{ fontSize: 16, fontWeight: 700, letterSpacing: 2 }} fill="#ffffff">
          BIOCHEMISTRY REPORT
        </text>

        {/* patient block */}
        <g style={{ fontSize: 13.5 }}>
          <text x="36" y="176">
            <tspan style={{ fontWeight: 700 }}>Patient:</tspan> Abdul Karim
          </text>
          <text x="330" y="176">
            <tspan style={{ fontWeight: 700 }}>Age/Sex:</tspan> 68 Y / M
          </text>
          <text x="36" y="200">
            <tspan style={{ fontWeight: 700 }}>Ref. by:</tspan> Dr. Farhana Islam
          </text>
          <text x="330" y="200">
            <tspan style={{ fontWeight: 700 }}>Sample:</tspan>{' '}
            <tspan opacity={faintDate ? 0.5 : undefined}>{sampleDate.split('-').reverse().join('/')}</tspan>
          </text>
          <text x="36" y="224">
            <tspan style={{ fontWeight: 700 }}>Lab ID:</tspan> {labId}
          </text>
        </g>
        <line x1="36" x2="564" y1="242" y2="242" stroke="#cfc8b8" />

        {/* results table */}
        <g transform="translate(0 280)">
          <text x="36" style={{ fontSize: 12.5, fontWeight: 700 }} fill={INK_SOFT}>
            TEST
          </text>
          <text x="300" style={{ fontSize: 12.5, fontWeight: 700 }} fill={INK_SOFT}>
            RESULT
          </text>
          <text x="380" style={{ fontSize: 12.5, fontWeight: 700 }} fill={INK_SOFT}>
            UNIT
          </text>
          <text x="455" style={{ fontSize: 12.5, fontWeight: 700 }} fill={INK_SOFT}>
            REFERENCE
          </text>
          <line x1="36" x2="564" y1="12" y2="12" stroke={INK} strokeWidth="1.2" />
          {results.map((row, i) => {
            const printed = TESTS[row.id]
            return (
              <g key={row.id} transform={`translate(0 ${46 + i * 46})`}>
                <text x="36" style={{ fontSize: 15 }}>
                  {printed.test}
                </text>
                <text x="300" style={{ fontSize: 15, fontWeight: 700 }}>
                  {row.result}
                  {row.high && (
                    <tspan dx="6" fill="#b91c1c">
                      H
                    </tspan>
                  )}
                </text>
                <text x="380" style={{ fontSize: 14 }} fill={INK_SOFT}>
                  {printed.unit}
                </text>
                <text x="455" style={{ fontSize: 12.5 }} fill={INK_SOFT}>
                  {printed.ref}
                </text>
                <line x1="36" x2="564" y1="16" y2="16" stroke="#e4ddcf" />
              </g>
            )
          })}
        </g>

        <text x="36" y="510" style={{ fontSize: 12 }} fill={INK_SOFT}>
          H = above the reference range. Results relate only to the sample received.
        </text>

        <Signature x={70} y={712} />
        <line x1="50" x2="230" y1="728" y2="728" stroke="#cfc8b8" />
        <text x="140" y="746" textAnchor="middle" style={{ fontSize: 11 }} fill={INK_SOFT}>
          Medical Technologist
        </text>
        <Signature x={400} y={712} />
        <line x1="370" x2="550" y1="728" y2="728" stroke="#cfc8b8" />
        <text x="460" y="746" textAnchor="middle" style={{ fontSize: 11 }} fill={INK_SOFT}>
          Consultant Pathologist
        </text>
      </g>
    </Paper>
  )
}

const MARCH_2026: PrintedResult[] = [
  { id: 'hba1c', result: '8.1', high: true },
  { id: 'fbs', result: '9.2', high: true },
  { id: 'creatinine', result: '1.0', high: false },
  { id: 'ldl', result: '2.4', high: false },
]

/** The 12 Mar 2026 report behind Figure 1. */
export function LabReportScan({ title }: { title: string }) {
  return <LabReport title={title} sampleDate="2026-03-12" labId="TDC-2603-0412" results={MARCH_2026} />
}

const FOLLOW_UP = SAMPLES.find((s) => s.record.scan === 'lab-followup')!.record

/** The follow-up report offered on the Add-record screen, printed from its sample record so the two cannot drift apart. */
export function FollowUpLabScan({ title }: { title: string }) {
  const { date, labValues = [] } = FOLLOW_UP
  return (
    <LabReport
      title={title}
      sampleDate={date}
      labId={`TDC-${date.slice(2, 4)}${date.slice(5, 7)}-0977`}
      results={labValues.map((v) => ({ id: v.id as PrintedResult['id'], result: v.value.toFixed(1), high: v.flag === 'high' }))}
      faintDate
    />
  )
}
