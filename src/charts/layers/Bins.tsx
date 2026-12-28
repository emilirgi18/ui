'use client'
import { paintOf } from '../colors.js'
import { binCounts, bins as makeBins, type Bin } from '../core/bins.js'
import { numberFormatter } from '../core/format.js'
import { num } from '../core/paths.js'
import type { Accessor, NumberFormat, Point, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'
import { groupSeries, readMarks } from './groups.js'

export interface BinsProps<R> {
  /** The measure counted into bins, one value a row. */
  value: Accessor<R>
  /** Overlays up to three groups, each counted on its own. */
  seriesBy?: Accessor<R>
  /** About how many bins (nice widths), or each bin's exact width. */
  bins?: number
  /** Each bin's exact width, in place of `bins`. */
  binWidth?: number
  /** Bar heights as each group's share of its rows, not counts. */
  share?: boolean
  /** How the measure is written (bin edges). */
  valueFormat?: NumberFormat
}

interface Extra {
  bins: Bin[]
  overlay: boolean
}

const W = 1000

function prepare(props: BinsProps<unknown>, input: LayerInput): Prepared {
  const labels = input.labels
  // the measure is read through the layer, not the chart's x
  const rows = readMarks(
    { ...input, x: undefined },
    { y: props.value, seriesBy: props.seriesBy },
    'linear',
    'count',
  )
  const { series: groups } = groupSeries(
    rows,
    3,
    { single: props.share ? labels.share : labels.count, other: labels.other },
    undefined,
    props.seriesBy === undefined,
  )
  const values = rows.map((r) => r.y)
  const bs = makeBins(values, { count: props.bins, width: props.binWidth })
  const edge = numberFormatter(input.locale, props.valueFormat)
  const pct = numberFormatter(input.locale, { style: 'percent', maximumFractionDigits: 1 })
  const series: Series[] = groups.map((g) => {
    const own = g.points.map((p) => p.y as number)
    const counts = binCounts(own, bs)
    const n = own.length
    const points: Point[] = bs.map((b, i) => {
      const c = counts[i] ?? 0
      return { x: b.x0, y: props.share ? (n ? c / n : 0) : c, value: c, row: i }
    })
    return {
      ...g,
      points,
      format: { maximumFractionDigits: 0 },
      yFormat: props.share ? pct : undefined,
    }
  })
  const binOf = new Map<XValue, Bin>(bs.map((b) => [b.x0, b]))
  const heights = series.flatMap((s) => s.points.map((p) => p.y as number))
  const first = bs[0]
  const last = bs[bs.length - 1]
  const extra: Extra = { bins: bs, overlay: series.length > 1 }
  return {
    kind: 'bins',
    series,
    dropped: [],
    extent: heights.length ? [0, Math.max(...heights)] : null,
    zero: true,
    band: false,
    swatch: series.length > 1 ? 'line' : 'block',
    extra,
    axis: props.share ? { format: { style: 'percent', maximumFractionDigits: 0 } } : undefined,
    xExtent: first && last ? [first.x0, last.x1] : undefined,
    xTitle: true,
    xText: (x) => {
      const b = binOf.get(x)
      return b ? `${edge(b.x0)}–${edge(b.x1)}` : typeof x === 'number' ? edge(x) : String(x)
    },
    shape: (frame, xi, key) => {
      const b = bs[xi]
      const p = series.find((s) => s.key === key)?.points[xi]
      if (!b || !p || p.y === null) return null
      return {
        kind: 'hbar',
        fx0: frame.x.map(b.x0) as number,
        fx1: frame.x.map(b.x1) as number,
        y0: frame.val.map(0),
        y1: frame.val.map(p.y),
      }
    },
    hit: (frame, fx, py) => {
      const v = (frame.x as { invert(p: number): number }).invert(fx)
      const xi = bs.findIndex((b, i) => v >= b.x0 && (v < b.x1 || i === bs.length - 1))
      if (xi < 0) return null
      let key: string | undefined
      let gap = Infinity
      for (const s of series) {
        const y = s.points[xi]?.y
        if (y == null) continue
        const d = Math.abs(frame.val.map(y) - py)
        if (d < gap) [key, gap] = [s.key, d]
      }
      return { xi, key }
    },
  }
}

/** Counts of a measure in bins of equal width: bars side by side, or up to three groups as outlines. */
export function Bins<R>(_props: BinsProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const base = frame.val.map(0)
  const xOf = (v: number) => (frame.x.map(v as never) as number) * W
  return (
    <g data-layer="bins">
      <svg
        viewBox={`0 0 ${W} ${frame.height}`}
        preserveAspectRatio="none"
        width="100%"
        height={frame.height}
        overflow="visible"
      >
        {layer.series.map((s) => {
          const tops = s.points.map((p) => frame.val.map(p.y ?? 0))
          if (!extra.overlay)
            return (
              <path
                key={s.key}
                d={extra.bins
                  .map((b, i) =>
                    (s.points[i]?.y ?? 0) > 0
                      ? `M${num(xOf(b.x0))},${num(base)}V${num(tops[i] as number)}H${num(xOf(b.x1))}V${num(base)}Z`
                      : '',
                  )
                  .join('')}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                className={`${paintOf(s).fill} stroke-surface`}
              />
            )
          // overlaid groups: a step outline over a light wash
          const d =
            `M${num(xOf(extra.bins[0]?.x0 ?? 0))},${num(base)}` +
            extra.bins.map((b, i) => `V${num(tops[i] as number)}H${num(xOf(b.x1))}`).join('') +
            `V${num(base)}`
          return (
            <g key={s.key}>
              <path d={`${d}Z`} fillOpacity="0.12" className={paintOf(s).fill} />
              <path
                d={d}
                fill="none"
                strokeWidth="2"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className={paintOf(s).stroke}
              />
            </g>
          )
        })}
      </svg>
    </g>
  )
}

Bins.chartLayer = { kind: 'bins', prepare } satisfies LayerDescriptor<BinsProps<unknown>>
