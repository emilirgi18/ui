'use client'
import { num, pct } from '../core/paths.js'
import { seriesFrom } from '../core/rows.js'
import type { BandScale } from '../core/scale.js'
import type { Accessor, Point, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { Frame, LayerDescriptor, LayerInput, Prepared, Shape } from '../frame/types.js'

export interface DumbbellProps<R> {
  /** The first value of each row (before). */
  from: Accessor<R>
  /** The second value of each row (after). */
  to: Accessor<R>
  /** The first value's name in the legend, readout and table ("2023"). */
  fromLabel?: string
  /** The second value's name in the legend, readout and table ("2024"). */
  toLabel?: string
}

// two steps of one hue: the later value darker in light mode, lighter in dark (the ramp flips)
const FROM = { fill: 'fill-chart-seq-4', bg: 'bg-chart-seq-4' }
const TO = { fill: 'fill-chart-seq-6', bg: 'bg-chart-seq-6' }

interface Extra {
  points: Map<string, Map<XValue, Point>>
}

function prepareDumbbell(props: DumbbellProps<unknown>, input: LayerInput): Prepared {
  const base = {
    data: input.data,
    x: input.x,
    xKind: input.xKind,
    timeZone: input.timeZone,
    aggregate: 'last' as const,
  }
  const from = seriesFrom({
    ...base,
    y: [{ key: 'from', y: props.from, label: props.fromLabel ?? input.labels.before }],
  })[0]
  const to = seriesFrom({
    ...base,
    y: [{ key: 'to', y: props.to, label: props.toLabel ?? input.labels.after }],
  })[0]
  const series: Series[] = [
    ...(from ? [{ ...from, paint: FROM }] : []),
    ...(to ? [{ ...to, paint: TO }] : []),
  ]
  const ys = series.flatMap((s) => s.points.map((p) => p.y).filter((v): v is number => v !== null))
  const extra: Extra = { points: new Map(series.map((s) => [s.key, new Map(s.points.map((p) => [p.x, p]))])) }
  return {
    kind: 'dumbbell',
    series,
    dropped: [],
    extent: ys.length ? [Math.min(...ys), Math.max(...ys)] : null,
    zero: false,
    band: true,
    perRow: 1,
    swatch: 'dot',
    extra,
    shape: (frame, xi, key) => dot(frame, extra, xi, key),
    hit: (frame, fx, py) => {
      const horizontal = frame.orientation === 'horizontal'
      const v = (frame.cat as BandScale).invert(horizontal ? py : fx)
      if (v === undefined) return null
      const xi = frame.xIndex(v)
      const along = horizontal ? fx : py
      let key: string | undefined
      let gap = Infinity
      for (const s of series) {
        const shape = dot(frame, extra, xi, s.key)
        if (shape?.kind !== 'point') continue
        const d = Math.abs((horizontal ? shape.fx : shape.y) - along) * (horizontal ? frame.plotWidth : 1)
        if (d < gap) [key, gap] = [s.key, d]
      }
      return { xi, key }
    },
  }
}

function dot(frame: Frame, extra: Extra, xi: number, key: string): Shape | null {
  const x = frame.xs[xi]
  const p = x === undefined ? undefined : extra.points.get(key)?.get(x)
  if (x === undefined || !p || p.y === null) return null
  const c = (frame.cat as BandScale).centre(x)
  const v = frame.val.map(p.y)
  return frame.orientation === 'horizontal'
    ? { kind: 'point', fx: v, y: c, r: 5 }
    : { kind: 'point', fx: c, y: v, r: 5 }
}

/** Two dots a row joined by a line: before and after, in two shades of one hue. */
export function Dumbbell<R>(_props: DumbbellProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const horizontal = frame.orientation === 'horizontal'
  return (
    <g data-layer="dumbbell">
      {frame.xs.map((x, xi) => {
        const dots = layer.series
          .map((s) => ({ s, shape: dot(frame, extra, xi, s.key) }))
          .filter(
            (d): d is { s: Series; shape: Extract<Shape, { kind: 'point' }> } => d.shape?.kind === 'point',
          )
        const [a, b] = dots
        return (
          <g key={String(x)}>
            {a && b && horizontal && (
              <rect
                x={pct(Math.min(a.shape.fx, b.shape.fx))}
                y={num(a.shape.y - 1)}
                width={pct(Math.abs(b.shape.fx - a.shape.fx))}
                height="2"
                className="fill-line-strong"
              />
            )}
            {a && b && !horizontal && (
              <svg x={pct(a.shape.fx)} overflow="visible">
                <rect
                  x="-1"
                  y={num(Math.min(a.shape.y, b.shape.y))}
                  width="2"
                  height={num(Math.abs(b.shape.y - a.shape.y))}
                  className="fill-line-strong"
                />
              </svg>
            )}
            {dots.map(({ s, shape }) => (
              <circle
                key={s.key}
                cx={pct(shape.fx)}
                cy={num(shape.y)}
                r={shape.r}
                strokeWidth="2"
                className={`${s.paint?.fill ?? ''} stroke-surface`}
              />
            ))}
          </g>
        )
      })}
    </g>
  )
}

Dumbbell.chartLayer = { kind: 'dumbbell', prepare: prepareDumbbell } satisfies LayerDescriptor<
  DumbbellProps<unknown>
>
