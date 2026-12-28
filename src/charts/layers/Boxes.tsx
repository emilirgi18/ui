'use client'
import { fill as fillText } from '../../lib/fill.js'
import { fill, onFill, paintOf } from '../colors.js'
import { num, pct } from '../core/paths.js'
import type { BandScale } from '../core/scale.js'
import { boxStats, type BoxStats } from '../core/stats.js'
import type { Accessor, NumberFormat, Point, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { Frame, LayerDescriptor, LayerInput, Prepared, Shape } from '../frame/types.js'
import { halfBand, spreadDots, valuesBy } from './spread.js'

export interface BoxesProps<R> {
  /** The measure; rows are grouped by the chart's `x` into one box each. */
  y: Accessor<R>
  /** The measure's name in the readout and the table ("Wait, minutes"). */
  label?: string
  /**
    How the values are written in the readout and the table: `Intl.NumberFormat` options or a function. The
    chart's `format` without it.
  */
  format?: NumberFormat
  /** Also draw every value as a dot over its box. */
  points?: boolean
}

interface Extra {
  stats: Map<XValue, BoxStats>
  values: Map<XValue, number[]>
  points: boolean
}

function prepare(props: BoxesProps<unknown>, input: LayerInput): Prepared {
  const labels = input.labels
  const values = valuesBy(input, props.y)
  const stats = new Map<XValue, BoxStats>()
  for (const [x, vs] of values) {
    const s = boxStats(vs)
    if (s) stats.set(x, s)
  }
  const xs = [...stats.keys()]
  const column = (key: string, label: string, pick: (s: BoxStats) => number, count = false): Series => ({
    key,
    label,
    slot: 0,
    points: xs.map((x, row): Point => {
      const v = pick(stats.get(x) as BoxStats)
      return { x, y: v, value: v, row }
    }),
    format: count ? { maximumFractionDigits: 0 } : props.format,
  })
  const median: Series = {
    ...column('median', labels.median, (s) => s.median),
    label: props.label ?? labels.median,
  }
  const table = [
    column('lowest', labels.lowest, (s) => s.low),
    column('q1', labels.q1, (s) => s.q1),
    column('q3', labels.q3, (s) => s.q3),
    column('highest', labels.highest, (s) => s.high),
    column('outliers', labels.outliers, (s) => s.outliers.length, true),
    column('count', labels.count, (s) => s.count, true),
  ]
  const all = [...values.values()].flat()
  const extra: Extra = { stats, values, points: !!props.points }
  return {
    kind: 'boxes',
    series: [median],
    dropped: [],
    table,
    extent: all.length ? [Math.min(...all), Math.max(...all)] : null,
    zero: false,
    band: true,
    swatch: 'block',
    extra,
    rowsAt: (xi) => {
      const s = stats.get(xs[xi] as XValue)
      if (!s) return []
      return [
        { label: labels.q3, value: s.q3 },
        { label: labels.q1, value: s.q1 },
        { label: labels.highest, value: s.high },
        { label: labels.lowest, value: s.low },
        ...(s.outliers.length
          ? [{ label: labels.outliers, value: s.outliers.length, text: String(s.outliers.length) }]
          : []),
      ]
    },
    notes: (words) =>
      [...stats.entries()]
        .filter(([, s]) => s.outliers.length > 0)
        .map(([x, s]) =>
          fillText(labels.noteLine, {
            name: `${words.x(x)}, ${labels.outliers.toLowerCase()}`,
            value: s.outliers.map(words.y).join(', '),
          }),
        ),
    shape: (frame, xi) => boxShape(frame, extra, xi),
    hit: (frame, fx) => {
      const v = (frame.cat as BandScale).invert(fx)
      return v === undefined ? null : { xi: frame.xIndex(v), key: 'median' }
    },
  }
}

function boxShape(frame: Frame, extra: Extra, xi: number): Shape | null {
  const x = frame.xs[xi]
  const s = x === undefined ? undefined : extra.stats.get(x)
  if (x === undefined || !s) return null
  return {
    kind: 'vbar',
    fx: (frame.cat as BandScale).centre(x),
    half: halfBand(frame),
    y0: frame.val.map(s.q1),
    y1: frame.val.map(s.q3),
  }
}

/** One box a category: the middle half of its values, the median, whiskers to 1.5 × IQR, outliers as rings. */
export function Boxes<R>(_props: BoxesProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const s0 = layer.series[0]
  if (!s0) return null
  const w = halfBand(frame)
  const y = (v: number) => frame.val.map(v)
  const midFill = extra.points ? 'fill-ink' : onFill(s0.slot)
  return (
    <g data-layer="boxes">
      {frame.xs.map((x) => {
        const s = extra.stats.get(x)
        if (!s) return null
        const top = y(s.q3)
        const bottom = y(s.q1)
        const dots = extra.points ? (extra.values.get(x) ?? []) : []
        const offsets = extra.points ? spreadDots(frame, dots, w) : []
        const box = {
          x: num(-w),
          y: num(top),
          width: num(w * 2),
          height: num(Math.max(2, bottom - top)),
          rx: '4',
        }
        return (
          <svg key={String(x)} x={pct((frame.cat as BandScale).centre(x))} overflow="visible">
            {dots.map((v, i) => (
              <circle
                key={i}
                cx={num(offsets[i] ?? 0)}
                cy={num(y(v))}
                r="4"
                strokeWidth="2"
                className={`${fill(s0.slot)} stroke-surface`}
              />
            ))}
            <rect
              x="-1"
              y={num(y(s.high))}
              width="2"
              height={num(Math.max(0, top - y(s.high)))}
              className="fill-line-strong"
            />
            <rect
              x="-1"
              y={num(bottom)}
              width="2"
              height={num(Math.max(0, y(s.low) - bottom))}
              className="fill-line-strong"
            />
            <rect x="-6" y={num(y(s.high) - 1)} width="12" height="2" className="fill-line-strong" />
            <rect x="-6" y={num(y(s.low) - 1)} width="12" height="2" className="fill-line-strong" />
            {extra.points ? (
              // over the dots: the box as an outline, so both read
              <rect {...box} strokeWidth="2" className="fill-none stroke-ink" />
            ) : (
              <rect {...box} className={paintOf(s0).fill} />
            )}
            <rect x={num(-w)} y={num(y(s.median) - 1)} width={num(w * 2)} height="2" className={midFill} />
            {!extra.points &&
              s.outliers.map((v, i) => (
                <circle
                  key={i}
                  cy={num(y(v))}
                  r="4"
                  strokeWidth="2"
                  className={`fill-surface ${paintOf(s0).stroke}`}
                />
              ))}
          </svg>
        )
      })}
    </g>
  )
}

Boxes.chartLayer = { kind: 'boxes', prepare } satisfies LayerDescriptor<BoxesProps<unknown>>
