import { SAMPLES } from '@/data/mock/samples'
import { BANGLA_FONT, INK, INK_SOFT, Paper, PRINT_FONT, Signature } from './Paper'

const CARD = SAMPLES.find((s) => s.record.scan === 'vax-card')!
const PEN = '#1d3c8a'
const HANDWRITING = "'Segoe Script', 'Bradley Hand', 'Comic Sans MS', cursive"

/** A small vaccination card from the invented clinic: printed, with the date filled in by hand. */
export function VaccineCardScan({ title }: { title: string }) {
  return (
    <Paper title={title} height={CARD.paperHeight}>
      <g style={{ fontFamily: PRINT_FONT }} fill={INK}>
        {/* header band */}
        <rect width="600" height="78" fill="#1d4ed8" />
        <rect x="30" y="16" width="46" height="46" rx="10" fill="#ffffff" />
        <path d="M41 51 L53 28 L65 51 Z" fill="#1d4ed8" />
        <text x="88" y="38" style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1 }} fill="#ffffff">
          RANGPUR CITY CLINIC
        </text>
        <text x="88" y="60" style={{ fontSize: 14, fontFamily: BANGLA_FONT }} fill="#e8eefc">
          রংপুর সিটি ক্লিনিক · টিকাদান কক্ষ
        </text>
        <text x="570" y="38" textAnchor="end" style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5 }} fill="#ffffff">
          VACCINATION CARD
        </text>
        <text x="570" y="60" textAnchor="end" style={{ fontSize: 14, fontFamily: BANGLA_FONT }} fill="#e8eefc">
          টিকার কার্ড
        </text>

        {/* who it belongs to */}
        <g style={{ fontSize: 13.5 }}>
          <text x="36" y="113">
            <tspan style={{ fontWeight: 700 }}>Name:</tspan> Abdul Karim
          </text>
          <text x="330" y="113">
            <tspan style={{ fontWeight: 700 }}>Age/Sex:</tspan> 68 Y / M
          </text>
          <text x="36" y="137">
            <tspan style={{ fontWeight: 700 }}>Card no.:</tspan> RCC-V-02417
          </text>
        </g>
        <line x1="36" x2="564" y1="156" y2="156" stroke="#cfc8b8" />

        {/* one row: the vaccine, the date in pen, the batch */}
        <g style={{ fontSize: 12.5, fontWeight: 700 }} fill={INK_SOFT}>
          <text x="36" y="184">
            VACCINE
          </text>
          <text x="296" y="184">
            DATE GIVEN
          </text>
          <text x="446" y="184">
            BATCH
          </text>
        </g>
        <line x1="36" x2="564" y1="196" y2="196" stroke={INK} strokeWidth="1.2" />
        <text x="36" y="226" style={{ fontSize: 16, fontWeight: 700 }}>
          Influenza (seasonal)
        </text>
        <text x="36" y="246" style={{ fontSize: 14, fontFamily: BANGLA_FONT }} fill={INK_SOFT}>
          ইনফ্লুয়েঞ্জা · বছরে একবার
        </text>
        <text x="296" y="232" transform="rotate(-3 296 232)" style={{ fontSize: 19, fontFamily: HANDWRITING }} fill={PEN}>
          {CARD.record.date.split('-').reverse().join('/')}
        </text>
        <text x="446" y="228" style={{ fontSize: 14 }} fill={INK_SOFT}>
          FLU26-0418
        </text>
        <line x1="36" x2="564" y1="264" y2="264" stroke="#e4ddcf" />

        <text x="36" y="302" style={{ fontSize: 15, fontWeight: 600, fontFamily: BANGLA_FONT }}>
          পরের ডোজ: এক বছর পর
        </text>
        <text x="36" y="322" style={{ fontSize: 12 }} fill={INK_SOFT}>
          Next dose: after one year. Please bring this card.
        </text>

        <Signature x={420} y={336} />
        <line x1="400" x2="560" y1="352" y2="352" stroke="#cfc8b8" />
        <text x="480" y="370" textAnchor="middle" style={{ fontSize: 11 }} fill={INK_SOFT}>
          Vaccinator
        </text>
      </g>
    </Paper>
  )
}
