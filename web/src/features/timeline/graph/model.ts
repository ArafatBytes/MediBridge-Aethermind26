import type { HealthRecord, Localized, RecordType } from '@/data/types'
import { daysBetween } from '@/lib/dates'

/** Something a record holds: a medicine, a measured value, a finding or a vaccine. */
export interface GraphItem {
  id: string
  kind: 'medicine' | 'value' | 'finding' | 'vaccine'
  label: Localized
  /** Outside its reference range. */
  flagged?: boolean
  /** The same medicine in two records gets a thread between them. */
  medicineId?: string
}

export interface GraphNode {
  id: string
  type: RecordType
  record: HealthRecord
  items: GraphItem[]
  position: [number, number, number]
  /** The bubble around a record is everything inside it, so it grows with its contents. */
  radius: number
  /** Which side of the bubble its label hangs on, as seen on screen. */
  labelSide: 'above' | 'below' | 'left' | 'right'
}

export interface GraphLink {
  from: string
  to: string
}

interface ThreadEnd {
  node: string
  item: string
}

export interface GraphModel {
  nodes: GraphNode[]
  /** "Led to": one record caused the next (TL-08). */
  links: GraphLink[]
  /** The same medicine carried on from one record to the next that lists it. */
  threads: { from: ThreadEnd; to: ThreadEnd }[]
  today: [number, number, number]
}

const same = (text: string): Localized => ({ bn: text, en: text })

function itemsOf(record: HealthRecord): GraphItem[] {
  return [
    ...(record.medicines ?? []).map((m): GraphItem => ({
      id: `${record.id}:m:${m.id}`,
      kind: 'medicine',
      label: same(m.brand),
      medicineId: m.id,
    })),
    ...(record.labValues ?? []).map((v): GraphItem => ({
      id: `${record.id}:v:${v.id}`,
      kind: 'value',
      label: v.label,
      flagged: v.flag !== 'normal',
    })),
    ...(record.findings ?? []).map((f, i): GraphItem => ({ id: `${record.id}:f:${i}`, kind: 'finding', label: f.label })),
    ...(record.vaccines ?? []).map((v, i): GraphItem => ({ id: `${record.id}:x:${i}`, kind: 'vaccine', label: v })),
  ]
}

/**
 * Records in date order along a gently winding path. A longer gap in time is a longer step, so the
 * distances mean something. Wide canvases run left to right; upright ones (phones) run top to bottom
 * with the newest record first, like the list.
 */
export function buildGraph(records: HealthRecord[], todayISO: string, upright: boolean): GraphModel {
  const step = (from: string, to: string) => 1.45 + 0.34 * Math.log1p(Math.max(0, daysBetween(from, to)) / 30)
  const along = [0]
  records.slice(1).forEach((r, i) => along.push(along[i] + step(records[i].date, r.date)))
  const last = records.at(-1)
  const end = last ? along[along.length - 1] + Math.max(1.5, step(last.date, todayISO) * 0.85) : 0
  const middle = end / 2

  const place = (distance: number, i: number): [number, number, number] => {
    const side = i % 2 ? -1 : 1
    const depth = Math.sin(i * 1.9 + 0.6) * 1.25
    return upright
      ? [side * -0.95, distance - middle, depth * 0.7]
      : [distance - middle, side * (1.45 + 0.25 * Math.sin(i * 2.3)), depth]
  }

  const nodes = records.map((record, i): GraphNode => {
    const items = itemsOf(record)
    return {
      id: record.id,
      type: record.type,
      record,
      items,
      position: place(along[i], i),
      radius: 0.62 + 0.055 * Math.min(items.length, 7),
      labelSide: upright ? (i % 2 ? 'right' : 'left') : i % 2 ? 'below' : 'above',
    }
  })

  const ids = new Set(records.map((r) => r.id))
  const links = records.flatMap((r) => (r.ledTo ?? []).filter((to) => ids.has(to)).map((to) => ({ from: r.id, to })))

  const threads: GraphModel['threads'] = []
  const lastSeen = new Map<string, ThreadEnd>()
  for (const node of nodes) {
    for (const item of node.items) {
      if (!item.medicineId) continue
      const here = { node: node.id, item: item.id }
      const before = lastSeen.get(item.medicineId)
      if (before) threads.push({ from: before, to: here })
      lastSeen.set(item.medicineId, here)
    }
  }

  return { nodes, links, threads, today: upright ? [0, end - middle, 0] : [end - middle, 0, 0] }
}

/** The whole illness story a record belongs to: everything before and after it along "led to" links. */
export function storyOf(links: GraphLink[], id: string): Set<string> {
  const story = new Set([id])
  let grew = true
  while (grew) {
    grew = false
    for (const { from, to } of links) {
      if (story.has(from) !== story.has(to)) {
        story.add(from).add(to)
        grew = true
      }
    }
  }
  return story
}
