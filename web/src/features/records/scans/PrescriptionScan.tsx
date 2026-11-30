import { BANGLA_FONT, INK, INK_SOFT, Paper, PRINT_FONT, Signature } from './Paper'

const ITEMS = [
  { line: 'Tab. Comet 500 mg', note: '1+0+1 — খাবারের পরে — চলবে' },
  { line: 'Tab. Comprid 80 mg', note: '1+0+0 — সকালে খাবারের আগে — চলবে' },
  { line: 'Cap. Seclo 20 mg', note: '1+0+0 — খাবারের ৩০ মিনিট আগে — চলবে' },
  { line: 'Tab. Amdocal 5 mg', note: '1+0+0 — চলবে' },
  { line: 'Tab. Atova 10 mg', note: '0+0+1 — রাতে — চলবে' },
]

const LEFT = [
  ['C/C', ['Polyuria', 'Fatigue']],
  ['O/E', ['BP 150/90 mmHg', 'Wt 72 kg']],
  ['Ix', ['HbA1c 8.1%', 'FBS 9.2 mmol/L', 'S. Creat 1.0']],
  ['Dx', ['T2DM (uncontrolled)', 'HTN', 'Dyslipidaemia']],
] as const

/** A printed prescription from the invented diabetes clinic (2 Apr 2026). */
export function PrescriptionScan({ title }: { title: string }) {
  return (
    <Paper title={title}>
      <g style={{ fontFamily: PRINT_FONT }} fill={INK}>
        {/* letterhead */}
        <text x="36" y="62" style={{ fontSize: 27, fontWeight: 700 }} fill="#0b4f4f">
          Dr. Farhana Islam
        </text>
        <text x="36" y="86" style={{ fontSize: 13 }} fill={INK_SOFT}>
          MBBS, FCPS (Medicine), MD (Endocrinology)
        </text>
        <text x="36" y="106" style={{ fontSize: 13, fontWeight: 700 }}>
          Diabetes &amp; Hormone Specialist
        </text>
        <text x="36" y="127" style={{ fontSize: 14, fontFamily: BANGLA_FONT }} fill={INK_SOFT}>
          ডায়াবেটিস ও হরমোন বিশেষজ্ঞ
        </text>
        <text x="564" y="62" textAnchor="end" style={{ fontSize: 13, fontWeight: 700 }}>
          Diabetic &amp; Endocrine Centre
        </text>
        <text x="564" y="82" textAnchor="end" style={{ fontSize: 13 }} fill={INK_SOFT}>
          Rangpur
        </text>
        <text x="564" y="102" textAnchor="end" style={{ fontSize: 12 }} fill={INK_SOFT}>
          Chamber: 5–9 pm (Sat–Thu)
        </text>
        <rect x="36" y="144" width="528" height="3" fill="#0f766e" />

        {/* patient line */}
        <text x="36" y="176" style={{ fontSize: 14 }}>
          <tspan style={{ fontWeight: 700 }}>Name:</tspan> Abdul Karim
          <tspan x="300" style={{ fontWeight: 700 }}>Age:</tspan> 68 Y
          <tspan x="420" style={{ fontWeight: 700 }}>Date:</tspan> 02/04/2026
        </text>
        <line x1="36" x2="564" y1="192" y2="192" stroke="#cfc8b8" />

        {/* clinical notes */}
        <line x1="196" x2="196" y1="206" y2="700" stroke="#cfc8b8" />
        {LEFT.map(([head, lines], i) => (
          <g key={head} transform={`translate(36 ${232 + i * 112})`}>
            <text style={{ fontSize: 13, fontWeight: 700 }}>{head}:</text>
            {lines.map((l, j) => (
              <text key={l} y={22 + j * 20} style={{ fontSize: 13 }} fill={INK_SOFT}>
                {l}
              </text>
            ))}
          </g>
        ))}

        {/* Rx */}
        <text x="216" y="246" style={{ fontSize: 40, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700 }} fill="#0b4f4f">
          ℞
        </text>
        {ITEMS.map((item, i) => (
          <g key={item.line} transform={`translate(222 ${292 + i * 62})`}>
            <text style={{ fontSize: 16, fontWeight: 700 }}>
              {i + 1}. {item.line}
            </text>
            <text x="20" y="24" style={{ fontSize: 15, fontFamily: BANGLA_FONT }} fill={INK_SOFT}>
              {item.note}
            </text>
          </g>
        ))}

        {/* advice and follow-up */}
        <g transform="translate(222 616)" style={{ fontFamily: BANGLA_FONT }}>
          <text style={{ fontSize: 15, fontWeight: 700 }}>উপদেশ:</text>
          <text y="24" style={{ fontSize: 14 }} fill={INK_SOFT}>
            • প্রতিদিন ৩০ মিনিট হাঁটবেন
          </text>
          <text y="46" style={{ fontSize: 14 }} fill={INK_SOFT}>
            • মিষ্টি আর সাদা ভাত কম খাবেন
          </text>
          <text y="74" style={{ fontSize: 14, fontWeight: 600 }}>
            ৩ মাস পর HbA1c করে দেখা করবেন।
          </text>
        </g>

        <Signature x={420} y={760} />
        <line x1="400" x2="560" y1="776" y2="776" stroke="#cfc8b8" />
        <text x="480" y="794" textAnchor="middle" style={{ fontSize: 11 }} fill={INK_SOFT}>
          Signature
        </text>
      </g>
    </Paper>
  )
}
