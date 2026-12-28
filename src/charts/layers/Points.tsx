'use client'
import { useMemo, useState } from 'react'
import { fill as fillText } from '../../lib/fill.js'
import { useHydrated } from '../../lib/hydrated.js'
import { paintOf } from '../colors.js'
import { numberFormatter } from '../core/format.js'
import { Nearest } from '../core/nearest.js'
import { num, pct } from '../core/paths.js'
import { leastSquares } from '../core/stats.js'
import { perCell } from '../core/thin.js'
import { niceDomain, niceStep } from '../core/ticks.js'
import type { Accessor, NumberFormat } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import { at } from '../frame/layout.js'
import type { Frame, Item, LayerDescriptor, LayerInput, Prepared, Shape } from '../frame/types.js'
import { CanvasDots, drawMode, type Renderer } from './CanvasDots.js'
import { groupSeries, readMarks } from './groups.js'

export interface PointsProps<R> {
  /** Each point's value (up); its place across is the chart's `x`, a number or a time. */
  y: Accessor<R>
  /** The value's name ("Weight, kg"). */
  label?: string
  /**
    How the values are written in the readout and the table: `Intl.NumberFormat` options or a function. The
    chart's `format` without it.
  */
  format?: NumberFormat
  /** Colours points by group: up to three, the rest fold into "Other". */
  seriesBy?: Accessor<R>
  /** Bubbles: each point's area follows this value (none of zero or less is drawn). */
  size?: Accessor<R>
  /** The size value's name in the readout and the table ("Population"). */
  sizeLabel?: string
  /** How the size values are written: `Intl.NumberFormat` options or a function. */
  sizeFormat?: NumberFormat
  /** A least-squares line through each group's points. */
  trend?: boolean
  /** Each point's name: the readout's heading and the table's first column. */
  name?: Accessor<R>
  /** The names column's heading. */
  nameLabel?: string
}

interface Mark {
  key: string
  slot: number
  x: number
  y: number
  r: number
}

interface Extra {
  marks: Mark[]
  trends: { key: string; a: number; b: number; x0: number; x1: number }[]
  near: { width: number; index: Nearest } | null
  renderer: Renderer
}

const BIG = 20

function prepare(props: PointsProps<unknown>, input: LayerInput): Prepared {
  const labels = input.labels
  const xKind = input.xKind === 'time' || input.xKind === 'log' ? input.xKind : 'linear'
  const rows = readMarks(input, props as PointsProps<unknown>, xKind, 'value')
  const { series, keyOf } = groupSeries(
    rows,
    3,
    { single: props.label ?? labels.value, other: labels.other },
    props.format,
    props.seriesBy === undefined,
  )
  const sizes = rows.map((r) => r.size ?? null)
  const bubbles = props.size !== undefined
  const top = Math.max(0, ...sizes.filter((v): v is number => v !== null && v > 0))
  const radius = (v: number | null | undefined) =>
    !bubbles ? 4 : v != null && v > 0 && top > 0 ? Math.max(2, BIG * Math.sqrt(v / top)) : 0
  const sizeText = numberFormatter(input.locale, props.sizeFormat)
  const sizeLabel = props.sizeLabel ?? labels.size

  const items: Item[] = rows.map((r) => ({
    key: keyOf(r),
    x: r.x,
    y: r.y,
    value: r.y,
    row: r.row,
    label: r.name,
    more: bubbles
      ? [
          {
            label: sizeLabel,
            text: r.size == null ? labels.noValue : sizeText(r.size),
            value: r.size ?? Number.NaN,
          },
        ]
      : undefined,
  }))
  const marks: Mark[] = rows.map((r) => ({
    key: keyOf(r),
    slot: 1,
    x: r.x as number,
    y: r.y,
    r: radius(r.size),
  }))

  const trends: Extra['trends'] = []
  if (props.trend)
    for (const s of series) {
      const own = rows.filter((r) => keyOf(r) === s.key)
      const fit = leastSquares(own.map((r) => [r.x as number, r.y] as const))
      if (!fit) continue
      const xs = own.map((r) => r.x as number)
      trends.push({ key: s.key, ...fit, x0: Math.min(...xs), x1: Math.max(...xs) })
    }

  const ys = [...rows.map((r) => r.y), ...trends.flatMap((t) => [t.a + t.b * t.x0, t.a + t.b * t.x1])]
  const xs = rows.map((r) => r.x as number)
  // a number axis rounds out to nice ends; time keeps its own
  const xExtent: [number, number] | undefined =
    xs.length && xKind === 'linear' ? niceDomain(Math.min(...xs), Math.max(...xs), 5) : undefined
  const extra: Extra = { marks, trends, near: null, renderer: input.renderer }

  // the size key: the biggest size rounded down to 1, 2 or 5, and a quarter of it
  const step = top > 0 ? niceStep(top, 1) : 0
  const keyTop = step > 0 ? Math.max(step / 10, Math.floor(top / (step / 10)) * (step / 10)) : 0
  const keyValues = keyTop > 0 ? [keyTop, Number((keyTop / 4).toPrecision(2))] : []

  return {
    kind: 'points',
    series,
    dropped: [],
    extent: ys.length ? [Math.min(...ys), Math.max(...ys)] : null,
    zero: false,
    band: false,
    swatch: 'dot',
    extra,
    items,
    itemHeading: 'named',
    itemName: props.nameLabel,
    xExtent,
    sizeKey: bubbles
      ? { label: sizeLabel, steps: keyValues.map((v) => ({ r: radius(v), text: sizeText(v) })) }
      : undefined,
    xTitle: true,
    notes: (words) =>
      trends.map((t) =>
        fillText(labels.trend, {
          name: series.find((s) => s.key === t.key)?.label ?? '',
          // a fitted value is an estimate: three significant digits
          from: words.y(Number((t.a + t.b * t.x0).toPrecision(3))),
          to: words.y(Number((t.a + t.b * t.x1).toPrecision(3))),
        }),
      ),
    shape: (frame, local) => markShape(frame, marks[local]),
    hit: (frame, fx, py) => {
      if (!extra.near || extra.near.width !== frame.plotWidth) {
        const w = frame.plotWidth
        extra.near = {
          width: w,
          index: new Nearest(
            marks.map((m) => at(frame.x, m.x) * w),
            marks.map((m) => frame.val.map(m.y)),
            Math.max(24, BIG + 4),
            w,
          ),
        }
      }
      const i = extra.near.index.find(fx * frame.plotWidth, py, bubbles ? BIG + 4 : 16)
      return i < 0 ? null : { xi: i, key: marks[i]?.key }
    },
  }
}

function markShape(frame: Frame, m: Mark | undefined): Shape | null {
  if (!m) return null
  return { kind: 'point', fx: at(frame.x, m.x), y: frame.val.map(m.y), r: Math.max(m.r, 2) }
}

const W = 1000

/** Points placed by two numbers; with `size`, bubbles; with `trend`, a least-squares line a group. */
export function Points<R>(_props: PointsProps<R>) {
  const ctx = useLayer()
  const hydrated = useHydrated()
  const [failed, setFailed] = useState(false)
  const frame = ctx?.frame
  const layer = ctx?.layer
  const extra = layer?.extra as Extra | undefined
  const mode = extra ? drawMode(extra.renderer, extra.marks.length, hydrated, failed) : 'svg'
  // bubbles largest first, so small ones stay on top
  const order = useMemo(
    () =>
      extra
        ? extra.marks.map((_, i) => i).sort((a, b) => (extra.marks[b]?.r ?? 0) - (extra.marks[a]?.r ?? 0))
        : [],
    [extra],
  )
  const dots = useMemo(
    () =>
      mode === 'canvas' && extra && frame
        ? order.flatMap((i) => {
            const m = extra.marks[i] as Mark
            return m.r > 0 ? [{ key: m.key, fx: at(frame.x, m.x), dx: 0, y: frame.val.map(m.y), r: m.r }] : []
          })
        : [],
    [mode, extra, frame, order],
  )
  const paints = useMemo(() => (layer?.series ?? []).map((s) => [s.key, paintOf(s).fill] as const), [layer])
  if (!frame || !layer || !extra) return null
  const slotOf = new Map(layer.series.map((s) => [s.key, s]))
  // before the script, a dense scatter sends one dot a 4px cell
  const shown =
    mode === 'thin'
      ? perCell(
          order,
          (i) => at(frame.x, (extra.marks[i] as Mark).x),
          (i) => frame.val.map((extra.marks[i] as Mark).y),
          frame.markWidth,
          4,
        )
      : order
  return (
    <g data-layer="points">
      {mode === 'canvas' ? (
        <CanvasDots dots={dots} paints={paints} height={frame.height} onFail={setFailed} />
      ) : (
        shown.map((i) => {
          const m = extra.marks[i] as Mark
          const s = slotOf.get(m.key)
          if (!s || m.r <= 0) return null
          return (
            <circle
              key={i}
              cx={pct(at(frame.x, m.x))}
              cy={num(frame.val.map(m.y))}
              r={num(m.r)}
              strokeWidth="2"
              className={`${paintOf(s).fill} stroke-surface`}
            />
          )
        })
      )}
      {extra.trends.length > 0 && (
        <svg
          viewBox={`0 0 ${W} ${frame.height}`}
          preserveAspectRatio="none"
          width="100%"
          height={frame.height}
          overflow="visible"
        >
          {extra.trends.map((t) => {
            const s = slotOf.get(t.key)
            if (!s) return null
            const x0 = at(frame.x, t.x0) * W
            const x1 = at(frame.x, t.x1) * W
            return (
              <path
                key={t.key}
                data-trend=""
                d={`M${num(x0)},${num(frame.val.map(t.a + t.b * t.x0))}L${num(x1)},${num(frame.val.map(t.a + t.b * t.x1))}`}
                fill="none"
                strokeWidth="2"
                strokeDasharray="6 4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className={paintOf(s).stroke}
              />
            )
          })}
        </svg>
      )}
    </g>
  )
}

Points.chartLayer = { kind: 'points', prepare } satisfies LayerDescriptor<PointsProps<unknown>>
