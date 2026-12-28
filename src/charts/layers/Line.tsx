'use client'
import { paintOf } from '../colors.js'
import { linePath, num, pct, runs, type Curve } from '../core/paths.js'
import { rebase } from '../core/rebase.js'
import { foldSeries, seriesFrom } from '../core/rows.js'
import { perColumn } from '../core/thin.js'
import type { Accessor, Aggregate, Point, Series, XValue, YInput } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import { at } from '../frame/layout.js'
import type { Frame, Hit, LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'

export interface LineProps<R> {
  /** The value field, several fields (one line each), or series objects. */
  y: YInput<R>
  /** Splits long rows into one line per value of this field. */
  seriesBy?: Accessor<R>
  /** How rows with the same x in one series combine: sum (the default), mean, min, max or last. */
  aggregate?: Aggregate
  /** `linear`; `smooth` (monotone: never overshoots a value); `step` (each value holds until the next). */
  curve?: Curve
  /** A dot on every value (a point with gaps on both sides always gets one). */
  markers?: boolean
  /** `break` (default) leaves a gap where a value is missing; `connect` joins across it. */
  gaps?: 'break' | 'connect'
  /** Names each line at its end, in place of the legend, when the names sit apart. Default true. */
  ends?: boolean
}

interface Extra {
  points: Map<string, Map<XValue, Point>>
  curve: Curve
  markers: boolean
  connect: boolean
}

const W = 1000

export function prepareSeries(
  props: { y: YInput<unknown>; seriesBy?: Accessor<unknown>; aggregate?: Aggregate },
  input: LayerInput,
  indexable: boolean,
): { series: Series[]; dropped: Series[] } {
  let series = foldSeries(
    seriesFrom({
      data: input.data,
      x: input.x,
      xKind: input.xKind,
      timeZone: input.timeZone,
      y: props.y,
      seriesBy: props.seriesBy,
      aggregate: props.aggregate,
    }),
    input.maxSeries,
    input.labels.other,
  )
  let dropped: Series[] = []
  if (input.index && indexable) ({ series, dropped } = rebase(series, input.index))
  return { series, dropped }
}

const extentOf = (series: Series[]): [number, number] | null => {
  let lo = Infinity
  let hi = -Infinity
  for (const s of series)
    for (const p of s.points) if (p.y !== null) [lo, hi] = [Math.min(lo, p.y), Math.max(hi, p.y)]
  return Number.isFinite(lo) ? [lo, hi] : null
}

/** The nearest line at the nearest x, within 24px, or just the x (a crosshair). */
export function lineHit(
  frame: Frame,
  series: Series[],
  points: Extra['points'],
  fx: number,
  py: number,
): Hit | null {
  if (frame.xs.length === 0) return null
  let xi = 0
  let gap = Infinity
  frame.xs.forEach((x, i) => {
    const d = Math.abs(at(frame.x, x) - fx)
    if (d < gap) [xi, gap] = [i, d]
  })
  const x = frame.xs[xi] as XValue
  let key: string | undefined
  let near = 24
  for (const s of series) {
    const p = points.get(s.key)?.get(x)
    if (!p || p.y === null) continue
    const d = Math.abs(frame.val.map(p.y) - py)
    if (d <= near) [key, near] = [s.key, d]
  }
  return { xi, key }
}

function prepareLine(props: LineProps<unknown>, input: LayerInput): Prepared {
  const { series, dropped } = prepareSeries(props, input, true)
  const extra: Extra = {
    points: new Map(series.map((s) => [s.key, new Map(s.points.map((p) => [p.x, p]))])),
    curve: props.curve ?? 'linear',
    markers: !!props.markers,
    connect: props.gaps === 'connect',
  }
  return {
    kind: 'line',
    series,
    dropped,
    extent: extentOf(series),
    zero: false,
    band: false,
    swatch: 'line',
    crosshair: true,
    ends: props.ends ?? true,
    extra,
    shape: (frame, xi, key) => {
      const x = frame.xs[xi]
      const p = x === undefined ? undefined : extra.points.get(key)?.get(x)
      if (!p || p.y === null || x === undefined) return null
      return { kind: 'point', fx: at(frame.x, x), y: frame.val.map(p.y), r: 4 }
    },
    hit: (frame, fx, py) => lineHit(frame, series, extra.points, fx, py),
  }
}

/** The drawn runs of a series: split at gaps, cut per pixel column when long. */
export function drawnRuns(frame: Frame, s: Series, connect: boolean): [number, number][][] {
  const columns = Math.max(1, Math.round(frame.plotWidth * 2))
  return runs(s.points, (p) => p.y === null, connect).map((run) =>
    perColumn(
      run.map((p) => [at(frame.x, p.x), frame.val.map(p.y as number)] as [number, number]),
      (q) => q[0],
      (q) => q[1],
      columns,
    ),
  )
}

/** Lines through each series' values: 2px, round joins, in the stretched plot so the stroke stays 2px. */
export function Line<R>(_props: LineProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  return (
    <g data-layer="line">
      <svg
        viewBox={`0 0 ${W} ${frame.height}`}
        preserveAspectRatio="none"
        width="100%"
        height={frame.height}
        overflow="visible"
      >
        {layer.series.map((s) => {
          const d = drawnRuns(frame, s, extra.connect)
            .map((run) =>
              linePath(
                run.map(([fx, y]) => [fx * W, y] as const),
                extra.curve,
              ),
            )
            .join('')
          return (
            <path
              key={s.key}
              d={d}
              fill="none"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className={paintOf(s).stroke}
            />
          )
        })}
      </svg>
      {layer.series.map((s) => {
        const pts = s.points
        const dots = pts.filter(
          (p, i) =>
            p.y !== null &&
            (extra.markers ||
              ((pts[i - 1]?.y ?? null) === null && (pts[i + 1]?.y ?? null) === null && !extra.connect)),
        )
        if (dots.length === 0 || dots.length > 400) return null
        return (
          <g key={s.key} className={paintOf(s).fill}>
            {dots.map((p) => (
              <circle
                key={String(p.x)}
                cx={pct(at(frame.x, p.x))}
                cy={num(frame.val.map(p.y as number))}
                r="4"
                strokeWidth="2"
                className="stroke-surface"
              />
            ))}
          </g>
        )
      })}
    </g>
  )
}

Line.chartLayer = { kind: 'line', prepare: prepareLine } satisfies LayerDescriptor<LineProps<unknown>>
