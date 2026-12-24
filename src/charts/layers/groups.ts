import { read, toX, toY } from '../core/rows.js'
import type { Accessor, NumberFormat, Point, Series, XScaleKind, XValue } from '../core/types.js'
import type { LayerInput } from '../frame/types.js'

/** One row read for a layer that draws a mark a row (scatter, strip). */
export interface MarkRow {
  x: XValue
  y: number
  row: number
  group: string
  name?: string
  size?: number | null
}

/** Reads every row with an x and a value; the group from `seriesBy`, or `fallback` for all. */
export function readMarks(
  input: LayerInput,
  props: {
    y: Accessor<unknown>
    seriesBy?: Accessor<unknown>
    name?: Accessor<unknown>
    size?: Accessor<unknown>
  },
  xKind: XScaleKind,
  fallback: string,
): MarkRow[] {
  const out: MarkRow[] = []
  input.data.forEach((row, i) => {
    const x = input.x === undefined ? i : toX(read(row, input.x, i), xKind, input.timeZone)
    const y = toY(read(row, props.y, i))
    if (x === null || y === null) return
    if (xKind !== 'band' && xKind !== 'point' && typeof x !== 'number') return
    const g = props.seriesBy === undefined ? fallback : read(row, props.seriesBy, i)
    if (g == null) return
    const name = props.name === undefined ? undefined : read(row, props.name, i)
    out.push({
      x,
      y,
      row: i,
      group: String(g),
      name: name == null ? undefined : String(name),
      size: props.size === undefined ? undefined : toY(read(row, props.size, i)),
    })
  })
  return out
}

/**
 * One series a group in order of first appearance; groups past `max` fold into one "Other" (grey).
 * Returns the series and each row's series key.
 */
export function groupSeries(
  rows: readonly MarkRow[],
  max: number,
  labels: { single: string; other: string },
  format: NumberFormat | undefined,
  single: boolean,
): { series: Series[]; keyOf: (row: MarkRow) => string } {
  const order: string[] = []
  for (const r of rows) if (!order.includes(r.group)) order.push(r.group)
  const kept = new Set(order.length > max + 1 ? order.slice(0, max) : order)
  const OTHER = '\u0000other'
  const keyOf = (r: MarkRow) => (kept.has(r.group) ? r.group : OTHER)
  const points = new Map<string, Point[]>()
  for (const r of rows) {
    const k = keyOf(r)
    const list = points.get(k)
    const p = { x: r.x, y: r.y, value: r.y, row: r.row }
    if (list) list.push(p)
    else points.set(k, [p])
  }
  const series: Series[] = [...points.entries()].map(([key, pts]) => ({
    key,
    label: key === OTHER ? labels.other : single ? labels.single : key,
    slot: 1,
    points: pts,
    format,
    other: key === OTHER || undefined,
  }))
  return { series, keyOf }
}
