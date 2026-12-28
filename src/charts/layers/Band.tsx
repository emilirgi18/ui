'use client'
import { fill as fillText } from '../../lib/fill.js'
import { cx, paintOf } from '../colors.js'
import { areaPath, num, pct, runs } from '../core/paths.js'
import { seriesFrom, toX } from '../core/rows.js'
import { isBand } from '../core/scale.js'
import { perColumn } from '../core/thin.js'
import type { Accessor, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import { at } from '../frame/layout.js'
import type { Frame, LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'

export interface BandProps<R> {
  /**
   * The low end: a field or accessor for a range at each x (around a line), or a number for a band
   * across the plot (a target range).
   */
  low?: Accessor<R> | number
  /** The high end, as `low`: a field or accessor at each x, or a number across the plot. */
  high?: Accessor<R> | number
  /** A period along x, from one x value to another: a band from top to bottom of the plot. */
  from?: unknown
  /** The period's end along x, with `from`. */
  to?: unknown
  /** Its name: in the table, and for screen readers ("Usual range", "Target", "Sale"). */
  label?: string
  /** The key of the series it belongs to: it takes that series' colour. */
  of?: string
}

type Mode =
  | { kind: 'range'; low: Series; high: Series }
  | { kind: 'level'; low: number; high: number }
  | { kind: 'period'; from: XValue; to: XValue }

interface Extra {
  mode: Mode | null
  label: string
  of: string | undefined
}

const W = 1000
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

function prepareBand(props: BandProps<unknown>, input: LayerInput): Prepared {
  const label = props.label ?? input.labels.range
  let mode: Mode | null = null
  if (props.from !== undefined && props.to !== undefined) {
    const from = toX(props.from, input.xKind, input.timeZone)
    const to = toX(props.to, input.xKind, input.timeZone)
    if (from !== null && to !== null) mode = { kind: 'period', from, to }
  } else if (isNumber(props.low) && isNumber(props.high)) {
    mode = { kind: 'level', low: Math.min(props.low, props.high), high: Math.max(props.low, props.high) }
  } else if (
    props.low !== undefined &&
    props.high !== undefined &&
    !isNumber(props.low) &&
    !isNumber(props.high)
  ) {
    const read = (y: Accessor<unknown>, end: 'low' | 'high') =>
      seriesFrom({
        data: input.data,
        x: input.x,
        xKind: input.xKind,
        timeZone: input.timeZone,
        y: [{ key: `band:${label}:${end}`, y, label: fillText(input.labels[end], { name: label }) }],
        aggregate: end === 'low' ? 'min' : 'max',
      })[0]
    const low = read(props.low, 'low')
    const high = read(props.high, 'high')
    if (low && high) mode = { kind: 'range', low, high }
  }
  let extent: [number, number] | null = null
  if (mode?.kind === 'level') extent = [mode.low, mode.high]
  if (mode?.kind === 'range') {
    const ys = [...mode.low.points, ...mode.high.points].map((p) => p.y).filter(isNumber)
    if (ys.length) extent = [Math.min(...ys), Math.max(...ys)]
  }
  const extra: Extra = { mode, label, of: props.of }
  return {
    kind: 'band',
    series: [],
    dropped: [],
    extent,
    zero: false,
    band: false,
    swatch: null,
    extra,
    table: mode?.kind === 'range' ? [mode.low, mode.high] : undefined,
    notes:
      mode?.kind === 'level'
        ? ({ y }) => [fillText(input.labels.noteBand, { name: label, from: y(mode.low), to: y(mode.high) })]
        : mode?.kind === 'period'
          ? ({ x }) => [fillText(input.labels.noteBand, { name: label, from: x(mode.from), to: x(mode.to) })]
          : undefined,
  }
}

/** The x span of a period: whole bands when x is a band, else from one position to the other. */
function span(frame: Frame, from: XValue, to: XValue): [number, number] | null {
  const scale = frame.cat
  if (isBand(scale)) {
    const a = scale.index(from)
    const b = scale.index(to)
    if (a < 0 || b < 0) return null
    const [lo, hi] = a <= b ? [from, to] : [to, from]
    return [scale.map(lo), scale.map(hi) + scale.bandwidth]
  }
  const a = at(scale, from)
  const b = at(scale, to)
  return Number.isFinite(a) && Number.isFinite(b) ? [Math.min(a, b), Math.max(a, b)] : null
}

/**
 * A shaded band: a range around a line (`low` and `high` as fields), a target range across the plot
 * (`low` and `high` as numbers), or a period along x (`from` and `to`). Put it first, under the marks.
 */
export function Band<R>(_props: BandProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer, layers } = ctx
  const extra = layer.extra as Extra
  const mode = extra.mode
  if (!mode) return null
  const owner =
    extra.of === undefined ? undefined : layers.flatMap((p) => p.series).find((s) => s.key === extra.of)
  const tone = owner ? paintOf(owner).fill : 'fill-chart-muted'
  const horizontal = frame.orientation === 'horizontal'
  const name = (x: string | number, y: number, anchor: 'start' | 'end' = 'start') => (
    <text
      x={x}
      y={num(y)}
      textAnchor={anchor}
      fontSize="12"
      strokeWidth="3"
      paintOrder="stroke"
      className="fill-muted stroke-surface"
    >
      {extra.label}
    </text>
  )

  if (mode.kind === 'range') {
    const high = new Map(mode.high.points.map((p) => [p.x, p]))
    const pairs = mode.low.points.map((p) => ({ x: p.x, lo: p.y, hi: high.get(p.x)?.y ?? null }))
    const columns = Math.max(1, Math.round(frame.plotWidth * 2))
    const d = runs(pairs, (p) => p.lo === null || p.hi === null)
      .map((run) => {
        const edge = (pick: (p: (typeof run)[number]) => number) =>
          perColumn(
            run.map((p) => [at(frame.x, p.x) * W, frame.val.map(pick(p))] as [number, number]),
            (q) => q[0] / W,
            (q) => q[1],
            columns,
          )
        return areaPath(
          edge((p) => p.hi as number),
          edge((p) => p.lo as number),
        )
      })
      .join('')
    return (
      <g data-layer="band">
        <svg
          viewBox={`0 0 ${W} ${frame.height}`}
          preserveAspectRatio="none"
          width="100%"
          height={frame.height}
          overflow="visible"
        >
          <path d={d} fillOpacity="0.16" className={tone} />
        </svg>
      </g>
    )
  }

  if (mode.kind === 'level') {
    const a = frame.val.map(mode.low)
    const b = frame.val.map(mode.high)
    return (
      <g data-layer="band">
        {horizontal ? (
          <>
            <rect
              x={pct(Math.min(a, b))}
              y={frame.top}
              width={pct(Math.abs(b - a))}
              height={frame.bottom - frame.top}
              fillOpacity="0.14"
              className={tone}
            />
            <svg x={pct(Math.min(a, b))} overflow="visible">
              {name(4, frame.top + 12)}
            </svg>
          </>
        ) : (
          <>
            <rect
              x="0"
              y={num(Math.min(a, b))}
              width="100%"
              height={num(Math.abs(b - a))}
              fillOpacity="0.14"
              className={tone}
            />
            {name(4, Math.min(a, b) + 13)}
          </>
        )}
      </g>
    )
  }

  const s = span(frame, mode.from, mode.to)
  if (!s) return null
  return (
    <g data-layer="band">
      {horizontal ? (
        <rect
          x="0"
          y={num(s[0])}
          width="100%"
          height={num(s[1] - s[0])}
          fillOpacity="0.14"
          className={tone}
        />
      ) : (
        <>
          <rect
            x={pct(s[0])}
            y={frame.top}
            width={pct(s[1] - s[0])}
            height={frame.bottom - frame.top}
            fillOpacity="0.14"
            className={cx(tone)}
          />
          <svg x={pct(s[0])} overflow="visible">
            {name(4, frame.top + 12)}
          </svg>
        </>
      )}
    </g>
  )
}

Band.chartLayer = { kind: 'band', prepare: prepareBand } satisfies LayerDescriptor<BandProps<unknown>>
