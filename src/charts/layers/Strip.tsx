'use client'
import { paintOf } from '../colors.js'
import { Nearest } from '../core/nearest.js'
import { num, pct } from '../core/paths.js'
import type { BandScale } from '../core/scale.js'
import type { Accessor, NumberFormat, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { Frame, Item, LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'
import { groupSeries, readMarks } from './groups.js'
import { spreadDots } from './spread.js'

export interface StripProps<R> {
  /** Each row's value, placed along the value axis in its category (the chart's `x`). */
  y: Accessor<R>
  label?: string
  format?: NumberFormat
  /** Colours dots by group: up to three, the rest fold into "Other". */
  seriesBy?: Accessor<R>
  /** Each dot's name: the readout's heading and the table's first column. */
  name?: Accessor<R>
  nameLabel?: string
}

interface Dot {
  key: string
  x: XValue
  y: number
}

interface Extra {
  dots: Dot[]
  spread: { width: number; offsets: number[]; near: Nearest | null } | null
}

/** Every category's dots spread sideways, the same way every time, for the width they are drawn at. */
function offsets(frame: Frame, extra: Extra): number[] {
  if (extra.spread && extra.spread.width === frame.markWidth) return extra.spread.offsets
  const out = extra.dots.map(() => 0)
  const byX = new Map<XValue, number[]>()
  extra.dots.forEach((d, i) => {
    const list = byX.get(d.x)
    if (list) list.push(i)
    else byX.set(d.x, [i])
  })
  for (const list of byX.values()) {
    const spread = spreadDots(
      frame,
      list.map((i) => (extra.dots[i] as Dot).y),
    )
    list.forEach((i, k) => (out[i] = spread[k] ?? 0))
  }
  extra.spread = { width: frame.markWidth, offsets: out, near: null }
  return out
}

function prepare(props: StripProps<unknown>, input: LayerInput): Prepared {
  const labels = input.labels
  const rows = readMarks(input, props as StripProps<unknown>, 'band', 'value')
  const { series, keyOf } = groupSeries(
    rows,
    3,
    { single: props.label ?? labels.value, other: labels.other },
    props.format,
    props.seriesBy === undefined,
  )
  const items: Item[] = rows.map((r) => ({
    key: keyOf(r),
    x: r.x,
    y: r.y,
    value: r.y,
    row: r.row,
    label: r.name,
  }))
  const dots: Dot[] = rows.map((r) => ({ key: keyOf(r), x: r.x, y: r.y }))
  const extra: Extra = { dots, spread: null }
  const ys = rows.map((r) => r.y)
  const place = (frame: Frame, i: number) => {
    const d = dots[i] as Dot
    return {
      fx: (frame.cat as BandScale).centre(d.x) + (offsets(frame, extra)[i] ?? 0) / frame.plotWidth,
      y: frame.val.map(d.y),
    }
  }
  return {
    kind: 'strip',
    series,
    dropped: [],
    extent: ys.length ? [Math.min(...ys), Math.max(...ys)] : null,
    zero: false,
    band: true,
    swatch: 'dot',
    extra,
    items,
    itemHeading: 'x',
    itemName: props.nameLabel,
    shape: (frame, local) => (dots[local] ? { kind: 'point', ...place(frame, local), r: 4 } : null),
    hit: (frame, fx, py) => {
      offsets(frame, extra)
      const spread = extra.spread
      if (!spread) return null
      if (!spread.near) {
        const at = dots.map((_, i) => place(frame, i))
        spread.near = new Nearest(
          at.map((p) => p.fx * frame.plotWidth),
          at.map((p) => p.y),
          24,
          frame.plotWidth,
        )
      }
      const i = spread.near.find(fx * frame.plotWidth, py, 14)
      return i < 0 ? null : { xi: i, key: dots[i]?.key }
    },
  }
}

/** Every value as a dot along one axis, a column per category, spread sideways so none hide another. */
export function Strip<R>(_props: StripProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const off = offsets(frame, extra)
  const seriesOf = new Map(layer.series.map((s) => [s.key, s]))
  return (
    <g data-layer="strip">
      {frame.xs.map((x) => (
        <svg key={String(x)} x={pct((frame.cat as BandScale).centre(x))} overflow="visible">
          {extra.dots.map((d, i) => {
            if (d.x !== x) return null
            const s = seriesOf.get(d.key)
            return s ? (
              <circle
                key={i}
                cx={num(off[i] ?? 0)}
                cy={num(frame.val.map(d.y))}
                r="4"
                strokeWidth="2"
                className={`${paintOf(s).fill} stroke-surface`}
              />
            ) : null
          })}
        </svg>
      ))}
    </g>
  )
}

Strip.chartLayer = { kind: 'strip', prepare } satisfies LayerDescriptor<StripProps<unknown>>
