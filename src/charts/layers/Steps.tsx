'use client'
import { BG } from '../colors.js'
import { numberFormatter } from '../core/format.js'
import { num, pct } from '../core/paths.js'
import { read, toX, toY } from '../core/rows.js'
import { textWidth } from '../core/text.js'
import type { BandScale } from '../core/scale.js'
import type { Accessor, NumberFormat, Point, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { Frame, LayerDescriptor, LayerInput, LegendItem, Prepared } from '../frame/types.js'
import { BarMark, type Bar } from './Bars.js'

export interface StepsProps<R> {
  /** Each row's change: a rise or a fall from the running total. */
  y: Accessor<R>
  /**
   * Rows drawn as a total from zero: the running total so far, or (when the row has a value) that
   * value, which the running total starts from.
   */
  total?: Accessor<R>
  /** Adds a last bar with the final total under this name ("End of year"). */
  end?: string
  /** The value's name in the readout and the table ("Cash"). */
  label?: string
  /**
    How the values are written in the readout and the table: `Intl.NumberFormat` options or a function. The
    chart's `format` without it.
  */
  format?: NumberFormat
  /** Print each change (signed) and each total beside its bar. */
  valueLabels?: boolean
}

type Kind = 'rise' | 'fall' | 'total'
interface Step {
  x: XValue
  kind: Kind
  from: number
  to: number
}

const TONE: Record<Kind, { fill: string; bg: string }> = {
  rise: { fill: 'fill-chart-pos-2', bg: 'bg-chart-pos-2' },
  fall: { fill: 'fill-chart-neg-2', bg: 'bg-chart-neg-2' },
  // grey, not slot 1: the first categorical blue sits too near the rises' blue
  total: { fill: 'fill-chart-muted', bg: BG[0] as string },
}
const LABEL = 12

function prepare(props: StepsProps<unknown>, input: LayerInput): Prepared {
  const labels = input.labels
  const steps: Step[] = []
  const points: Point[] = []
  const running: Point[] = []
  let sum = 0
  input.data.forEach((row, i) => {
    const x = input.x === undefined ? i : toX(read(row, input.x, i), 'band', input.timeZone)
    if (x === null) return
    const v = toY(read(row, props.y, i))
    const isTotal = props.total !== undefined && !!read(row, props.total, i)
    if (isTotal) {
      if (v !== null) sum = v
      steps.push({ x, kind: 'total', from: 0, to: sum })
      points.push({ x, y: sum, value: sum, row: i })
    } else {
      if (v === null) return
      steps.push({ x, kind: v < 0 ? 'fall' : 'rise', from: sum, to: sum + v })
      points.push({ x, y: v, value: v, row: i })
      sum += v
    }
    running.push({ x, y: sum, value: sum, row: i })
  })
  if (props.end !== undefined) {
    steps.push({ x: props.end, kind: 'total', from: 0, to: sum })
    points.push({ x: props.end, y: sum, value: sum, row: -1 })
    running.push({ x: props.end, y: sum, value: sum, row: -1 })
  }
  const series: Series = {
    key: 'value',
    label: props.label ?? labels.value,
    slot: 0,
    points,
    format: props.format,
    paint: TONE.rise,
  }
  const table: Series = {
    key: 'running',
    label: labels.running,
    slot: 0,
    points: running,
    format: props.format,
  }
  const ends = steps.flatMap((s) => [s.from, s.to])
  const stepAt = new Map(steps.map((s) => [s.x, s]))
  const kinds = new Set(steps.map((s) => s.kind))
  const legend: LegendItem[] = (['rise', 'fall', 'total'] as const)
    .filter((k) => kinds.has(k))
    .map((k) => ({ key: k, label: labels[k], bg: TONE[k].bg, swatch: 'block' }))
  const f = numberFormatter(input.locale, props.format ?? input.format)
  const signed = (s: Step) => {
    const d = s.to - s.from
    return s.kind === 'total' ? f(s.to) : d > 0 ? `+${f(d)}` : f(d)
  }
  return {
    kind: 'steps',
    series: [series],
    dropped: [],
    table: [table],
    extent: ends.length ? [Math.min(...ends), Math.max(...ends)] : null,
    zero: true,
    band: true,
    swatch: null,
    legend: () => legend,
    room: props.valueLabels ? { top: LABEL + 6 } : undefined,
    extra: {
      steps,
      signed,
      widest: props.valueLabels ? Math.max(0, ...steps.map((s) => textWidth(signed(s), LABEL))) : 0,
    },
    paintAt: (_key, x) => {
      const s = stepAt.get(x)
      return s ? TONE[s.kind].bg : undefined
    },
    rowsAt: (xi) => {
      const p = running[xi]
      return p && p.y !== null ? [{ label: labels.running, value: p.y }] : []
    },
    shape: (frame, xi) => {
      const b = barOf(frame, steps[xi])
      return b ? b.shape : null
    },
    hit: (frame, fx) => {
      const v = (frame.cat as BandScale).invert(fx)
      return v === undefined ? null : { xi: frame.xIndex(v), key: 'value' }
    },
  }
}

function barOf(frame: Frame, s: Step | undefined): Bar | null {
  if (!s) return null
  const band = frame.cat as BandScale
  const thickness = Math.max(2, Math.min(24, band.bandwidth * frame.markWidth))
  const negative = s.to < s.from
  return {
    shape: {
      kind: 'vbar',
      fx: band.centre(s.x),
      half: thickness / 2,
      y0: frame.val.map(s.from),
      y1: frame.val.map(s.to),
    },
    round: 'end',
    negative,
    thickness,
  }
}

/** A waterfall: each change floats from the running total, joined by thin lines; totals stand on zero. */
export function Steps<R>(_props: StepsProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const { steps, signed, widest } = layer.extra as {
    steps: Step[]
    signed: (s: Step) => string
    widest: number
  }
  const band = frame.cat as BandScale
  // every label or none: where one would reach its neighbour's band, the readout and table carry them
  const labelled = widest > 0 && widest + 6 <= band.step * frame.markWidth
  return (
    <g data-layer="steps">
      {steps.slice(1).map((s, i) => {
        const before = steps[i] as Step
        const y = num(frame.val.map(before.to))
        return (
          <line
            key={`link${String(s.x)}`}
            x1={pct(band.centre(before.x))}
            x2={pct(band.centre(s.x))}
            y1={y}
            y2={y}
            strokeWidth="1"
            className="stroke-line-strong"
          />
        )
      })}
      {steps.map((s) => {
        const b = barOf(frame, s)
        if (!b || b.shape.kind !== 'vbar') return null
        const top = Math.min(b.shape.y0, b.shape.y1)
        const bottom = Math.max(b.shape.y0, b.shape.y1)
        return (
          <g key={String(s.x)}>
            <BarMark b={b} className={TONE[s.kind].fill} />
            {labelled && (
              <svg x={pct(b.shape.fx)} overflow="visible">
                <text
                  y={num(s.kind === 'fall' ? bottom + LABEL + 2 : top - 5)}
                  textAnchor="middle"
                  fontSize={LABEL}
                  className="fill-ink tabular-nums"
                  suppressHydrationWarning
                >
                  {signed(s)}
                </text>
              </svg>
            )}
          </g>
        )
      })}
    </g>
  )
}

Steps.chartLayer = { kind: 'steps', prepare } satisfies LayerDescriptor<StepsProps<unknown>>
