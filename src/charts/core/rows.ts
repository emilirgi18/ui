import {
  parseDate,
  parseDateTime,
  toZoned,
  type CalendarDate,
  type CalendarDateTime,
} from '@internationalized/date'
import type {
  Accessor,
  Aggregate,
  NumberFormat,
  Point,
  Series,
  SeriesSpec,
  XScaleKind,
  XValue,
  YInput,
} from './types.js'

/** Reads one value from a row through a field name or a function. */
export function read<R>(row: R, accessor: Accessor<R>, index: number): unknown {
  if (typeof accessor === 'function') return accessor(row, index)
  return row != null && typeof row === 'object' ? (row as Record<string, unknown>)[accessor] : undefined
}

const ISO = /^\d{4}-\d{2}(-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?)?$/
const ZONED = /(Z|[+-]\d{2}:?\d{2})$/

/** What kind of x a value suggests: dates and ISO date strings are time, numbers linear, the rest categories. */
export function kindOf(value: unknown): 'time' | 'linear' | 'band' | undefined {
  if (value == null) return undefined
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? 'time' : undefined
  if (typeof value === 'number') return Number.isFinite(value) ? 'linear' : undefined
  if (typeof value === 'string' && ISO.test(value)) return 'time'
  return 'band'
}

/** The x scale the first readable value suggests. */
export function detectX(values: Iterable<unknown>): 'time' | 'linear' | 'band' {
  for (const v of values) {
    const kind = kindOf(v)
    if (kind) return kind
  }
  return 'band'
}

/**
 * An ISO string to epoch milliseconds. A string with a zone or offset is that instant; one without
 * (a date, a month, a local date and time) is read in the chart's time zone, so the server and every
 * browser agree.
 */
export function parseTime(text: string, timeZone: string): number {
  if (!ISO.test(text)) return NaN
  const iso = text.replace(' ', 'T')
  if (ZONED.test(iso)) return Date.parse(iso)
  try {
    const local: CalendarDate | CalendarDateTime =
      iso.length === 7 ? parseDate(iso + '-01') : iso.length === 10 ? parseDate(iso) : parseDateTime(iso)
    return toZoned(local, timeZone).toDate().getTime()
  } catch {
    return NaN
  }
}

/** A raw x value as the scale reads it, or null when it can't be placed. */
export function toX(value: unknown, kind: XScaleKind, timeZone: string): XValue | null {
  if (value == null) return null
  if (kind === 'time') {
    const t =
      value instanceof Date
        ? value.getTime()
        : typeof value === 'number'
          ? value
          : typeof value === 'string'
            ? parseTime(value, timeZone)
            : NaN
    return Number.isFinite(t) ? t : null
  }
  if (kind === 'linear' || kind === 'log') {
    if (typeof value !== 'number' || !Number.isFinite(value)) return null
    return kind === 'log' && value <= 0 ? null : value
  }
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.toISOString() : null
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  return String(value)
}

/** A y value, or null for a gap: only finite numbers are values. */
export function toY(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

interface NormalSpec<R> {
  y: Accessor<R>
  key: string
  label: string
  wanted?: number
  format?: NumberFormat
}

function specs<R>(y: YInput<R>): NormalSpec<R>[] {
  const list = Array.isArray(y) ? (y as ReadonlyArray<string | SeriesSpec<R>>) : [y as Accessor<R>]
  return list.map((item, i) => {
    if (typeof item === 'string') return { y: item, key: item, label: item }
    if (typeof item === 'function') return { y: item, key: `series-${i + 1}`, label: `series-${i + 1}` }
    const spec = item as SeriesSpec<R>
    const key = spec.key ?? (typeof spec.y === 'string' ? spec.y : `series-${i + 1}`)
    return { y: spec.y, key, label: spec.label ?? key, wanted: spec.color, format: spec.format }
  })
}

function combine(values: (number | null)[], how: Aggregate): number | null {
  const real = values.filter((v): v is number => v !== null)
  if (real.length === 0) return null
  switch (how) {
    case 'mean':
      return real.reduce((a, b) => a + b, 0) / real.length
    case 'min':
      return Math.min(...real)
    case 'max':
      return Math.max(...real)
    case 'last':
      return real[real.length - 1] as number
    default:
      return real.reduce((a, b) => a + b, 0)
  }
}

export interface SeriesOptions<R> {
  data: readonly R[]
  /** The x field; without one, the row's position is x. */
  x?: Accessor<R>
  xKind: XScaleKind
  timeZone: string
  y: YInput<R>
  /** Splits long rows into one series per value of this field. */
  seriesBy?: Accessor<R>
  aggregate?: Aggregate
}

const ordered = (kind: XScaleKind) => kind === 'linear' || kind === 'log' || kind === 'time'

/** Rows to series, wide or long, with repeated x combined and gaps kept. Slots are assigned later. */
export function seriesFrom<R>(options: SeriesOptions<R>): Series[] {
  const { data, x, xKind, timeZone, seriesBy, aggregate = 'sum' } = options
  const all = specs(options.y)
  type Bucket = { x: XValue; values: (number | null)[]; row: number }
  const groups = new Map<string, { spec: NormalSpec<R>; buckets: Map<XValue, Bucket> }>()
  if (!seriesBy) for (const spec of all) groups.set(spec.key, { spec, buckets: new Map() })
  const first = all[0]
  data.forEach((row, i) => {
    const xv = x === undefined ? i : toX(read(row, x, i), xKind, timeZone)
    if (xv === null) return
    const targets: [string, NormalSpec<R>][] = []
    if (seriesBy && first) {
      const raw = read(row, seriesBy, i)
      if (raw == null) return
      const key = String(raw)
      if (!groups.has(key))
        groups.set(key, { spec: { ...first, key, label: key, wanted: undefined }, buckets: new Map() })
      targets.push([key, first])
    } else for (const spec of all) targets.push([spec.key, spec])
    for (const [key, spec] of targets) {
      const group = groups.get(key)
      if (!group) continue
      const value = toY(read(row, spec.y, i))
      const bucket = group.buckets.get(xv)
      if (bucket) bucket.values.push(value)
      else group.buckets.set(xv, { x: xv, values: [value], row: i })
    }
  })
  return [...groups.values()].map(({ spec, buckets }) => {
    const points: Point[] = [...buckets.values()].map((b) => {
      const value = combine(b.values, aggregate)
      return { x: b.x, y: value, value, row: b.row }
    })
    if (ordered(xKind)) points.sort((a, b) => (a.x as number) - (b.x as number))
    return { key: spec.key, label: spec.label, slot: 1, wanted: spec.wanted, points, format: spec.format }
  })
}

/** Every x in the series, in first-appearance order (categories) or ascending (numbers and time). */
export function xValues(series: readonly Series[], kind: XScaleKind): XValue[] {
  const seen = new Set<XValue>()
  for (const s of series) for (const p of s.points) seen.add(p.x)
  const list = [...seen]
  if (ordered(kind) || (list.length > 0 && list.every((v) => typeof v === 'number')))
    list.sort((a, b) => (a as number) - (b as number))
  return list
}

/**
 * Past `max` series, keeps the `max - 1` largest (by total size) in their order and sums the rest per
 * x into one "Other" series.
 */
export function foldSeries(series: Series[], max: number, otherLabel: string): Series[] {
  if (series.length <= max) return series
  const size = (s: Series) => s.points.reduce((a, p) => a + Math.abs(p.value ?? 0), 0)
  const keep = new Set(
    [...series]
      .sort((a, b) => size(b) - size(a))
      .slice(0, Math.max(0, max - 1))
      .map((s) => s.key),
  )
  const kept = series.filter((s) => keep.has(s.key))
  const sums = new Map<XValue, Point>()
  for (const s of series) {
    if (keep.has(s.key)) continue
    for (const p of s.points) {
      const at = sums.get(p.x)
      if (!at) sums.set(p.x, { ...p })
      else if (p.value !== null) {
        at.value = (at.value ?? 0) + p.value
        at.y = at.value
      }
    }
  }
  const order = series.flatMap((s) => s.points.map((p) => p.x))
  const points = [...sums.values()].sort((a, b) => order.indexOf(a.x) - order.indexOf(b.x))
  return [...kept, { key: '__other', label: otherLabel, slot: 0, points, other: true }]
}

/**
 * Colour slots by series key, never by rank: keys in `colors` (or a series' own `color`) keep their
 * slot; the rest take the free slots 1–8 in order. With `highlight`, every other series is grey (0).
 */
export function assignSlots(
  series: Series[],
  colors: Record<string, number> = {},
  highlight?: string,
): Series[] {
  const pinned = new Map<string, number>()
  for (const s of series) {
    // own keys only: a series named "constructor" must not read the object's own machinery
    const want = (Object.hasOwn(colors, s.key) ? colors[s.key] : undefined) ?? s.wanted
    if (want !== undefined && want >= 1 && want <= 8) pinned.set(s.key, Math.round(want))
  }
  const taken = new Set(pinned.values())
  let next = 1
  return series.map((s) => {
    if (s.other) return { ...s, slot: 0 }
    let slot = pinned.get(s.key)
    if (slot === undefined) {
      while (taken.has(next)) next++
      slot = next <= 8 ? next : 0
      taken.add(slot)
      next++
    }
    if (highlight !== undefined && s.key !== highlight) slot = 0
    return { ...s, slot }
  })
}
