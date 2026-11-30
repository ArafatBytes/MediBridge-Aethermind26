import { BANGLA_FONT, INK, INK_SOFT, Paper, PRINT_FONT, Signature } from './Paper'

const ROWS = [
  { test: 'HbA1c', result: '8.1', high: true, unit: '%', ref: '< 7.0 (diabetic target)' },
  { test: 'Fasting Plasma Glucose', result: '9.2', high: true, unit: 'mmol/L', ref: '4.4 – 7.2' },
  { test: 'Serum Creatinine', result: '1.0', high: false, unit: 'mg/dL', ref: '0.7 – 1.3' },
  { test: 'LDL Cholesterol', result: '2.4', high: false, unit: 'mmol/L', ref: '< 2.6' },
]

/** A printed lab report from the invented diagnostic centre (12 Mar 2026). */
export function LabReportScan({ title }: { title: string }) {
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
            <tspan style={{ fontWeight: 700 }}>Sample:</tspan> 12/03/2026
          </text>
          <text x="36" y="224">
            <tspan style={{ fontWeight: 700 }}>Lab ID:</tspan> TDC-2603-0412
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
          {ROWS.map((row, i) => (
            <g key={row.test} transform={`translate(0 ${46 + i * 46})`}>
              <text x="36" style={{ fontSize: 15 }}>
                {row.test}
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
                {row.unit}
              </text>
              <text x="455" style={{ fontSize: 12.5 }} fill={INK_SOFT}>
                {row.ref}
              </text>
              <line x1="36" x2="564" y1="16" y2="16" stroke="#e4ddcf" />
            </g>
          ))}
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
