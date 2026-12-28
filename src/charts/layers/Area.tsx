'use client'
import { warnOnce } from '../../lib/warn.js'
import { paintOf } from '../colors.js'
import { numberFormatter } from '../core/format.js'
import { areaPath, linePath, runs, type Curve } from '../core/paths.js'
import { xValues } from '../core/rows.js'
import { stack, type Segment } from '../core/stack.js'
import { perColumn } from '../core/thin.js'
import type { Accessor, Aggregate, Point, Series, XValue, YInput } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import { at } from '../frame/layout.js'
import type { Frame, Hit, LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'
import { lineHit, prepareSeries } from './Line.js'

export type AreaStack = 'none' | 'stacked' | 'percent'

export interface AreaProps<R> {
  /** The value field, several fields (one area each), or series objects. */
  y: YInput<R>
  /** Splits long rows into one area per value of this field. */
  seriesBy?: Accessor<R>
  /** How rows with the same x in one series combine: sum (the default), mean, min, max or last. */
  aggregate?: Aggregate
  /** `none` (default): each area from zero, see-through; `stacked`; `percent` (each x to 100%). */
  stack?: AreaStack
  /** linear (the default), smooth or step. */
  curve?: Curve
  /** `break` (default) leaves a gap where a value is missing; `connect` joins across it. Stacks count a gap as zero. */
  gaps?: 'break' | 'connect'
  /** Names each area at its end, in place of the legend, when the names sit apart (unstacked). Default true. */
  ends?: boolean
}

interface Extra {
  mode: AreaStack
  points: Map<string, Map<XValue, Point>>
  segments: Map<string, Map<XValue, Segment>> | null
  curve: Curve
  connect: boolean
}

const W = 1000
type Pt = [number, number]

const extentOf = (series: Series[]): [number, number] | null => {
  let lo = Infinity
  let hi = -Infinity
  for (const s of series)
    for (const p of s.points) if (p.y !== null) [lo, hi] = [Math.min(lo, p.y), Math.max(hi, p.y)]
  return Number.isFinite(lo) ? [lo, hi] : null
}

/** The edge of a stacked segment away from zero: where its line and the readout sit. */
const outer = (seg: Segment, value: number | null) => ((value ?? 0) < 0 ? seg.y0 : seg.y1)

function prepareArea(props: AreaProps<unknown>, input: LayerInput): Prepared {
  const mode = props.stack ?? 'none'
  const prepared = prepareSeries(props, input, mode === 'none')
  const { dropped } = prepared
  let { series } = prepared
  if (input.index && mode !== 'none')
    warnOnce('`index` applies to unstacked areas; stacked areas are drawn as they are.')
  let segments: Extra['segments'] = null
  let extent = extentOf(series)
  if (mode !== 'none') {
    const stacked = stack(series, xValues(series, input.xKind), mode)
    segments = stacked.segments
    extent = stacked.extent
    if (mode === 'percent') {
      const share = numberFormatter(input.locale, { style: 'percent', maximumFractionDigits: 0 })
      series = series.map((s) => ({
        ...s,
        yFormat: share,
        points: s.points.map((p) => {
          const seg = segments?.get(s.key)?.get(p.x)
          return { ...p, y: p.value === null || !seg ? null : Math.sign(p.value) * (seg.y1 - seg.y0) }
        }),
      }))
    }
  }
  const extra: Extra = {
    mode,
    points: new Map(series.map((s) => [s.key, new Map(s.points.map((p) => [p.x, p]))])),
    segments,
    curve: props.curve ?? 'linear',
    connect: props.gaps === 'connect',
  }
  const top = (frame: Frame, key: string, x: XValue): number | null => {
    const p = extra.points.get(key)?.get(x)
    if (!p) return null
    if (!segments) return p.y === null ? null : frame.val.map(p.y)
    const seg = segments.get(key)?.get(x)
    return seg && p.value !== null ? frame.val.map(outer(seg, p.value)) : null
  }
  return {
    kind: 'area',
    series,
    dropped,
    extent,
    zero: true,
    band: false,
    swatch: 'block',
    crosshair: true,
    stacked: mode !== 'none',
    ends: mode === 'none' ? (props.ends ?? true) : false,
    extra,
    axis: mode === 'percent' ? { format: { style: 'percent', maximumFractionDigits: 0 } } : undefined,
    shape: (frame, xi, key) => {
      const x = frame.xs[xi]
      const y = x === undefined ? null : top(frame, key, x)
      return x === undefined || y === null ? null : { kind: 'point', fx: at(frame.x, x), y, r: 4 }
    },
    hit: (frame, fx, py) => {
      if (!segments) return lineHit(frame, series, extra.points, fx, py)
      const near = lineHit(frame, [], extra.points, fx, py)
      const x = near ? frame.xs[near.xi] : undefined
      if (!near || x === undefined) return null
      const v = frame.val.invert(py)
      const inside = series.find((s) => {
        const seg = segments?.get(s.key)?.get(x)
        return seg && seg.y1 > seg.y0 && v >= seg.y0 && v <= seg.y1
      })
      return { xi: near.xi, key: inside?.key } satisfies Hit
    },
  }
}

/** Upper and lower edges of each drawn run, cut per pixel column when long. */
function shapes(frame: Frame, s: Series, extra: Extra): { upper: Pt[]; lower: Pt[]; line: Pt[] }[] {
  const columns = Math.max(1, Math.round(frame.plotWidth * 2))
  const thin = (pts: Pt[]) =>
    perColumn(
      pts,
      (q) => q[0] / W,
      (q) => q[1],
      columns,
    )
  if (!extra.segments) {
    const zero = frame.val.map(Math.min(Math.max(0, frame.val.domain[0]), frame.val.domain[1]))
    return runs(s.points, (p) => p.y === null, extra.connect).map((run) => {
      const upper = thin(run.map((p) => [at(frame.x, p.x) * W, frame.val.map(p.y as number)]))
      const first = upper[0] as Pt
      const last = upper[upper.length - 1] as Pt
      return {
        upper,
        lower: [
          [first[0], zero],
          [last[0], zero],
        ],
        line: upper,
      }
    })
  }
  const segs = extra.segments.get(s.key)
  const upper: Pt[] = []
  const lower: Pt[] = []
  const line: Pt[] = []
  for (const p of s.points) {
    const seg = segs?.get(p.x)
    if (!seg) continue
    const fx = at(frame.x, p.x) * W
    upper.push([fx, frame.val.map(seg.y1)])
    lower.push([fx, frame.val.map(seg.y0)])
    line.push([fx, frame.val.map(outer(seg, p.value))])
  }
  return upper.length ? [{ upper: thin(upper), lower: thin(lower), line: thin(line) }] : []
}

/**
 * Areas under lines: one or more see-through washes from zero, or stacked (to 100% with
 * `stack="percent"`), each with a 2px line along its edge.
 */
export function Area<R>(_props: AreaProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const stacked = extra.mode !== 'none'
  const drawn = layer.series.map((s) => ({ s, runs: shapes(frame, s, extra), paint: paintOf(s) }))
  return (
    <g data-layer="area">
      <svg
        viewBox={`0 0 ${W} ${frame.height}`}
        preserveAspectRatio="none"
        width="100%"
        height={frame.height}
        overflow="visible"
      >
        {drawn.map(({ s, runs: rs, paint }) => (
          <path
            key={`a${s.key}`}
            d={rs.map((r) => areaPath(r.upper, r.lower, extra.curve)).join('')}
            fillOpacity={stacked ? 0.22 : 0.1}
            className={paint.fill}
          />
        ))}
        {drawn.map(({ s, runs: rs, paint }) => (
          <path
            key={`l${s.key}`}
            d={rs.map((r) => linePath(r.line, extra.curve)).join('')}
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className={paint.stroke}
          />
        ))}
      </svg>
    </g>
  )
}

Area.chartLayer = { kind: 'area', prepare: prepareArea } satisfies LayerDescriptor<AreaProps<unknown>>
