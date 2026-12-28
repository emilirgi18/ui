'use client'
import { SEQ_BG, SEQ_FILL } from '../colors.js'
import { numberFormatter } from '../core/format.js'
import { num, pct } from '../core/paths.js'
import { read, toX, toY } from '../core/rows.js'
import type { BandScale } from '../core/scale.js'
import { textWidth } from '../core/text.js'
import type { Accessor, NumberFormat, Point, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { Frame, LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'
import { BarMark, type Bar } from './Bars.js'

export interface StagesProps<R> {
  /** Each stage's count, in the order the stages run (the chart's `x` names them). */
  y: Accessor<R>
  /** The count's name in the readout and the table ("Visitors"). */
  label?: string
  /**
    How the values are written in the readout and the table: `Intl.NumberFormat` options or a function. The
    chart's `format` without it.
  */
  format?: NumberFormat
}

interface Stage {
  x: XValue
  value: number
  share: number | null
  tone: number
  text: string
}

const LABEL = 12

function prepare(props: StagesProps<unknown>, input: LayerInput): Prepared {
  const labels = input.labels
  const read1: { x: XValue; v: number; row: number }[] = []
  input.data.forEach((row, i) => {
    const x = input.x === undefined ? i : toX(read(row, input.x, i), 'band', input.timeZone)
    const v = toY(read(row, props.y, i))
    if (x !== null && v !== null && v >= 0) read1.push({ x, v, row: i })
  })
  const f = numberFormatter(input.locale, props.format ?? input.format)
  const pctf = numberFormatter(input.locale, { style: 'percent', maximumFractionDigits: 1 })
  const n = read1.length
  // the ordered ramp: the first stage darkest (in dark mode, brightest), stepping lighter
  const stages: Stage[] = read1.map((r, i) => {
    const before = read1[i - 1]
    const share = before ? (before.v > 0 ? r.v / before.v : null) : null
    return {
      x: r.x,
      value: r.v,
      share,
      tone: n === 1 ? 6 : Math.round(7 - (i * 4) / (n - 1)),
      text: share === null ? f(r.v) : `${f(r.v)} · ${pctf(share)}`,
    }
  })
  const points: Point[] = read1.map((r) => ({ x: r.x, y: r.v, value: r.v, row: r.row }))
  const shares: Point[] = stages.map((s, i) => ({ x: s.x, y: s.share, value: s.share, row: i }))
  const series: Series = {
    key: 'value',
    label: props.label ?? labels.value,
    slot: 0,
    points,
    format: props.format,
    paint: { fill: SEQ_FILL[6] as string, bg: SEQ_BG[6] as string },
  }
  const table: Series = {
    key: 'share',
    label: labels.ofPrevious,
    slot: 0,
    points: shares,
    format: { style: 'percent', maximumFractionDigits: 1 },
  }
  const at = new Map(stages.map((s) => [s.x, s]))
  return {
    kind: 'stages',
    series: [series],
    dropped: [],
    table: [table],
    extent: points.length ? [0, Math.max(...points.map((p) => p.y as number))] : null,
    zero: true,
    band: true,
    perRow: 1,
    swatch: null,
    room: { right: Math.max(0, ...stages.map((s) => textWidth(s.text, LABEL))) + 10 },
    extra: stages,
    paintAt: (_key, x) => {
      const s = at.get(x)
      return s ? (SEQ_BG[s.tone] as string) : undefined
    },
    rowsAt: (xi) => {
      const s = stages[xi]
      return s && s.share !== null ? [{ label: labels.ofPrevious, value: s.share, text: pctf(s.share) }] : []
    },
    shape: (frame, xi) => barOf(frame, stages[xi])?.shape ?? null,
    hit: (frame, _fx, py) => {
      const v = (frame.cat as BandScale).invert(py)
      return v === undefined ? null : { xi: frame.xIndex(v), key: 'value' }
    },
  }
}

function barOf(frame: Frame, s: Stage | undefined): Bar | null {
  if (!s) return null
  const band = frame.cat as BandScale
  const thickness = Math.max(2, Math.min(24, band.bandwidth))
  const c = band.centre(s.x)
  return {
    shape: {
      kind: 'hbar',
      fx0: frame.val.map(0),
      fx1: frame.val.map(s.value),
      y0: c - thickness / 2,
      y1: c + thickness / 2,
    },
    round: 'end',
    negative: false,
    thickness,
  }
}

/** A funnel's stages as bars from the widest, each with its count and its share of the stage before. */
export function Stages<R>(_props: StagesProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const stages = layer.extra as Stage[]
  return (
    <g data-layer="stages">
      {stages.map((s) => {
        const b = barOf(frame, s)
        if (!b || b.shape.kind !== 'hbar') return null
        return (
          <g key={String(s.x)}>
            <BarMark b={b} className={SEQ_FILL[s.tone] as string} />
            <svg x={pct(b.shape.fx1)} overflow="visible">
              <text
                x="6"
                y={num((b.shape.y0 + b.shape.y1) / 2)}
                dy="0.32em"
                fontSize={LABEL}
                className="fill-ink tabular-nums"
                suppressHydrationWarning
              >
                {s.text}
              </text>
            </svg>
          </g>
        )
      })}
    </g>
  )
}

Stages.chartLayer = { kind: 'stages', prepare } satisfies LayerDescriptor<StagesProps<unknown>>
