'use client'
import { fill as fillText } from '../../lib/fill.js'
import { SEQ_BG, SEQ_FILL } from '../colors.js'
import { daysBetween, dayOf, weekdayNames, type Day } from '../core/calendar.js'
import { numberFormatter } from '../core/format.js'
import { pct } from '../core/paths.js'
import { read, toX, toY } from '../core/rows.js'
import type { BandScale } from '../core/scale.js'
import type { Accessor, NumberFormat, Point, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'
import { cellParts, cellScale, rowBox, type CellScale } from './heat.js'
import { DateText } from '../../lib/date-text.js'

export interface CellsProps<R> {
  /** Each cell's row (down); its column is the chart's `x`. */
  y: Accessor<R>
  /** The value that colours the cell. */
  value: Accessor<R>
  /** The value's name in the readout. */
  label?: string
  /**
    How the values are written in the readout and the table: `Intl.NumberFormat` options or a function. The
    chart's `format` without it.
  */
  format?: NumberFormat
  /** Colours around this value with the diverging pair (grey at it), in place of the ramp. */
  midpoint?: number
  /** The rows' order, top to bottom (default: as they first appear). */
  rows?: string[]
}

export interface DaysProps<R> {
  /** The value that colours each day; the day is the chart's `x`. */
  value: Accessor<R>
  /** The value's name in the readout ("Orders"). */
  label?: string
  /**
    How the values are written in the readout and the table: `Intl.NumberFormat` options or a function. The
    chart's `format` without it.
  */
  format?: NumberFormat
  /** Colours around this value with the diverging pair (grey at it), in place of the ramp. */
  midpoint?: number
  /** The first and last day shown (default: the data's). */
  from?: string | number | Date
  /** The last day shown; the data's last without it. */
  to?: string | number | Date
}

interface Extra {
  scale: CellScale
}

const PAINT = { fill: SEQ_FILL[4] as string, bg: SEQ_BG[4] as string }

function grid(
  series: Series[],
  props: { label?: string; format?: NumberFormat; midpoint?: number },
  input: LayerInput,
  rowHeight: number,
) {
  const values = series.flatMap((s) => s.points.map((p) => p.y).filter((v): v is number => v !== null))
  const scale = cellScale(
    values,
    input.locale,
    props.format ?? input.format,
    props.midpoint,
    input.labels.between,
  )
  const extra: Extra = { scale }
  return {
    series,
    dropped: [],
    extent: null,
    zero: false,
    band: true,
    bandPadding: [0, 0] as [number, number],
    rows: series.map((s) => s.label),
    rowHeight,
    swatch: null,
    legend: () => scale.legend,
    readoutOne: true,
    readoutLabel: props.label ?? input.labels.value,
    extra,
    ...cellParts(series, scale),
  } satisfies Omit<Prepared, 'kind'>
}

function prepareCells(props: CellsProps<unknown>, input: LayerInput): Prepared {
  const cells = new Map<string, Map<XValue, Point>>()
  input.data.forEach((row, i) => {
    const x = input.x === undefined ? i : toX(read(row, input.x, i), input.xKind, input.timeZone)
    const r = read(row, props.y, i)
    if (x === null || r == null) return
    const v = toY(read(row, props.value, i))
    const name = String(r)
    let line = cells.get(name)
    if (!line) cells.set(name, (line = new Map()))
    const p = line.get(x)
    // two rows for one cell add up
    if (p) p.y = p.value = p.y === null ? v : v === null ? p.y : p.y + v
    else line.set(x, { x, y: v, value: v, row: i })
  })
  const order = [
    ...(props.rows ?? []).filter((r) => cells.has(r)),
    ...[...cells.keys()].filter((r) => !props.rows?.includes(r)),
  ]
  const series: Series[] = order.map((name) => ({
    key: name,
    label: name,
    slot: 0,
    points: [...(cells.get(name)?.values() ?? [])],
    format: props.format,
    paint: PAINT,
  }))
  // the readout names the row as well as the column, so moving down reads more than a new number
  const rowOf = new Map(series.map((s) => [s.key, s.label]))
  return {
    kind: 'cells',
    ...grid(series, props, input, 28),
    headingAt: (x, key, xText) =>
      fillText(input.labels.cell, { row: rowOf.get(key) ?? key, column: xText(x) }),
  }
}

function prepareDays(props: DaysProps<unknown>, input: LayerInput): Prepared {
  const { timeZone: zone, locale, labels } = input
  const sums = new Map<number, { v: number | null; row: number }>()
  input.data.forEach((row, i) => {
    const t = input.x === undefined ? null : toX(read(row, input.x, i), 'time', zone)
    if (typeof t !== 'number') return
    const day = dayOf(t, zone, locale).t
    const v = toY(read(row, props.value, i))
    const had = sums.get(day)
    sums.set(day, {
      v: had ? (had.v === null ? v : v === null ? had.v : had.v + v) : v,
      row: had?.row ?? i,
    })
  })
  const known = [...sums.keys()]
  const edge = (v: DaysProps<unknown>['from']) => (v === undefined ? null : toX(v, 'time', zone))
  const from = edge(props.from) ?? (known.length ? Math.min(...known) : null)
  const to = edge(props.to) ?? (known.length ? Math.max(...known) : null)
  const days: Day[] =
    typeof from === 'number' && typeof to === 'number' ? daysBetween(from, to, zone, locale) : []
  const first = days[0]
  const names = first ? weekdayNames(locale, zone, first.week) : []
  const series: Series[] = names.map((name, k) => ({
    key: `day${k}`,
    label: name,
    slot: 0,
    points: [],
    format: props.format,
    paint: PAINT,
  }))
  const dayAt = new Map<string, Day>()
  for (const d of days) {
    const s = series[d.weekday]
    const sum = sums.get(d.t)
    s?.points.push({ x: d.week, y: sum?.v ?? null, value: sum?.v ?? null, row: sum?.row ?? -1 })
    dayAt.set(`${d.week}|day${d.weekday}`, d)
  }
  const month = new DateText(locale, { month: 'short', timeZone: zone })
  const monthYear = new DateText(locale, { month: 'short', year: 'numeric', timeZone: zone })
  // weekday and date written apart and joined, so every engine writes the same (some add a comma)
  const weekday = new DateText(locale, { weekday: 'short', timeZone: zone })
  const date = new DateText(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: zone,
  })
  const noon = (d: Day) => new Date(d.t + 12 * 36e5)
  const full = { format: (t: Date) => `${weekday.format(t)} ${date.format(t)}` }
  // a month's name over the week its first day falls in; the year on January and the first
  const colTicks = days
    .filter((d, i) => i === 0 || d.date.day === 1)
    .map((d, i) => ({ x: d.week, text: (i === 0 || d.date.month === 1 ? monthYear : month).format(noon(d)) }))
  const values = days.map((d) => sums.get(d.t)?.v).filter((v): v is number => typeof v === 'number')
  const f = numberFormatter(locale, props.format ?? input.format)
  const last = days[days.length - 1]
  return {
    kind: 'days',
    ...grid(series, props, input, 20),
    colTicks,
    headingAt: (x, key) => {
      const d = dayAt.get(`${x}|${key}`)
      return d ? full.format(noon(d)) : ''
    },
    summary: () =>
      first && last
        ? fillText(labels.calendar, {
            kind: labels.kind,
            from: full.format(noon(first)),
            to: full.format(noon(last)),
            min: values.length ? f(Math.min(...values)) : '',
            max: values.length ? f(Math.max(...values)) : '',
          })
        : labels.kind,
  }
}

/** Cells in rows and columns, coloured by value: light to dark, or two hues around a midpoint. */
function CellMarks() {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const band = frame.cat as BandScale
  return (
    <g data-layer={layer.kind}>
      {layer.series.map((s, i) => {
        const { y, h } = rowBox(frame, layer.series.length, i)
        return (
          <g key={s.key}>
            {s.points.map((p) =>
              p.y === null ? null : (
                <svg key={String(p.x)} x={pct(band.map(p.x))} width={pct(band.bandwidth)}>
                  <rect
                    width="100%"
                    y={y}
                    height={h}
                    rx="3"
                    strokeWidth="2"
                    className={`${extra.scale.stepOf(p.y).fill} stroke-surface`}
                  />
                </svg>
              ),
            )}
          </g>
        )
      })}
    </g>
  )
}

/** A heatmap's cells: rows (`y`) by the chart's columns (`x`), each coloured by `value`. */
export function Cells<R>(_props: CellsProps<R>) {
  return <CellMarks />
}
Cells.chartLayer = { kind: 'cells', prepare: prepareCells } satisfies LayerDescriptor<CellsProps<unknown>>

/** A calendar's days: a column a week, a row a weekday, as the locale orders them. */
export function Days<R>(_props: DaysProps<R>) {
  return <CellMarks />
}
Days.chartLayer = { kind: 'days', prepare: prepareDays } satisfies LayerDescriptor<DaysProps<unknown>>
