import { scaleLinear, scaleTime } from 'd3-scale'
import { line } from 'd3-shape'
import { TrendingUp } from 'lucide-react'
import { motion } from 'motion/react'
import { Card } from '@/components/ui/Card'
import type { HealthRecord } from '@/data/types'
import { addDays } from '@/lib/dates'
import { formatNumber, parseISODate } from '@/lib/format'
import { useRecordText } from '@/features/records/recordText'

const W = 760
const H = 250
const M = { top: 24, right: 28, bottom: 36, left: 40 }
const TARGET = 7

/**
 * Repeated HbA1c values charted over time (TL-13), with the target band shaded
 * and a plain-language summary. The numbers are also available as a table.
 */
export function TrendCard({ records }: { records: HealthRecord[] }) {
  const { shortDate, monthYear, lang, t } = useRecordText()
  const points = records
    .flatMap((r) => (r.labValues ?? []).filter((v) => v.id === 'hba1c').map((v) => ({ date: r.date, value: v.value })))
    .sort((a, b) => a.date.localeCompare(b.date))

  // No HbA1c at all (Nabila, Nasima): a card about blood sugar would only confuse.
  if (points.length === 0) return null
  if (points.length < 2) {
    return (
      <Card className="p-5">
        <h2 className="text-lg font-bold">{t('timeline.trendTitle')}</h2>
        <p className="mt-1 text-muted">{t('timeline.noTrend')}</p>
      </Card>
    )
  }

  const first = points[0]
  const last = points[points.length - 1]
  const x = scaleTime()
    .domain([addDays(parseISODate(first.date), -60), addDays(parseISODate(last.date), 60)])
    .range([M.left, W - M.right])
  const y = scaleLinear().domain([5, 10]).range([H - M.bottom, M.top])
  const path =
    line<{ date: string; value: number }>()
      .x((p) => x(parseISODate(p.date)))
      .y((p) => y(p.value))(points) ?? ''
  const num = (v: number) => formatNumber(v, lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const summary = t('timeline.trendSummary', {
    firstDate: shortDate(first.date),
    firstValue: num(first.value),
    lastDate: shortDate(last.date),
    lastValue: num(last.value),
  })

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-lab-soft text-accent-strong">
          <TrendingUp className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="lp-display lp-h3">
            {t('timeline.trendTitle')} <span className="text-muted">· <span lang="en">HbA1c</span></span>
          </h2>
          <p className="text-[0.95rem] text-muted">{summary}</p>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full" role="img" aria-label={summary}>
        {/* the target band: below 7% */}
        <rect
          x={M.left}
          y={y(TARGET)}
          width={W - M.left - M.right}
          height={y(5) - y(TARGET)}
          fill="var(--mb-brand-soft)"
        />
        <line x1={M.left} x2={W - M.right} y1={y(TARGET)} y2={y(TARGET)} stroke="var(--mb-brand)" strokeDasharray="5 5" strokeWidth={1.5} />
        <text x={W - M.right - 6} y={y(TARGET) + 18} textAnchor="end" className="fill-brand-strong text-[13px] font-semibold">
          {t('timeline.trendTarget')}
        </text>
        {[6, 8, 10].map((v) => (
          <text key={v} x={M.left - 10} y={y(v) + 4} textAnchor="end" className="fill-muted text-[12px]">
            {formatNumber(v, lang)}%
          </text>
        ))}
        <motion.path
          d={path}
          fill="none"
          stroke="var(--mb-lab)"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, ease: [0.2, 0, 0, 1], delay: 0.2 }}
        />
        {points.map((p, i) => {
          const isLast = i === points.length - 1
          const cx = x(parseISODate(p.date))
          const cy = y(p.value)
          return (
            <g key={p.date}>
              <rect
                x={cx - (isLast ? 8 : 6)}
                y={cy - (isLast ? 8 : 6)}
                width={isLast ? 16 : 12}
                height={isLast ? 16 : 12}
                rx={2}
                fill={isLast ? 'var(--mb-lab)' : 'var(--mb-surface)'}
                stroke="var(--mb-lab)"
                strokeWidth={3}
              />
              <text x={cx} y={cy - 16} textAnchor="middle" className="fill-ink text-[14px] font-bold">
                {num(p.value)}%
              </text>
              <text x={cx} y={H - 10} textAnchor="middle" className="fill-muted text-[12px]">
                {monthYear(p.date)}
              </text>
            </g>
          )
        })}
      </svg>

      <details className="group mt-2">
        <summary className="cursor-pointer rounded-md py-1 text-sm font-semibold text-brand-strong">
          {t('timeline.trendNumbers')}
        </summary>
        <table className="mt-2 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th scope="col" className="py-1.5 font-semibold">
                {t('timeline.colDate')}
              </th>
              <th scope="col" className="py-1.5 text-right font-semibold">
                {t('timeline.colValue')}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.date} className="border-b border-line-soft">
                <td className="py-1.5">{shortDate(p.date)}</td>
                <td className="tabular py-1.5 text-right font-semibold">{num(p.value)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </Card>
  )
}
