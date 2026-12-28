'use client'
import { num, pct } from '../core/paths.js'
import { seriesFrom } from '../core/rows.js'
import type { BandScale } from '../core/scale.js'
import type { Accessor, Point, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { Frame, LayerDescriptor, LayerInput, Prepared, Shape } from '../frame/types.js'

export interface BulletProps<R> {
  /** The measure, one bar a row. */
  value: Accessor<R>
  /** The target: a field (one a row) or a number (the same for every row). */
  target?: Accessor<R> | number
  /** Up to three range ends, low to high (poor, fair, good): fields or numbers, shaded grey behind. */
  ranges?: readonly (Accessor<R> | number)[]
  /** Names in the legend, readout and table. */
  valueLabel?: string
  /** The ranges' names, low to high ("Poor", "Fair", "Good"), in the legend, readout and table. */
  rangeLabels?: readonly string[]
}

// darkest first: the worst range reads heaviest
const RANGE_FILL = ['fill-chart-muted/60', 'fill-chart-muted/35', 'fill-chart-muted/18'] as const
const RANGE_BG = ['bg-chart-muted/60', 'bg-chart-muted/35', 'bg-chart-muted/18'] as const
const INK = { fill: 'fill-ink', bg: 'bg-ink', stroke: 'stroke-ink' }

interface Extra {
  points: Map<string, Map<XValue, Point>>
  ranges: string[]
  target: boolean
}

function prepareBullet(props: BulletProps<unknown>, input: LayerInput): Prepared {
  const base = { data: input.data, x: input.x, xKind: input.xKind, timeZone: input.timeZone }
  const one = (key: string, y: Accessor<unknown>, label: string) =>
    seriesFrom({ ...base, y: [{ key, y, label }], aggregate: 'last' })[0]
  const value = one('value', props.value, props.valueLabel ?? input.labels.value)
  if (!value)
    return { kind: 'bullet', series: [], dropped: [], extent: null, zero: true, band: true, swatch: 'block' }
  const constant = (key: string, n: number, label: string): Series => ({
    key,
    label,
    slot: 0,
    points: value.points.map((p) => ({ ...p, y: n, value: n })),
  })
  const either = (key: string, y: Accessor<unknown> | number, label: string): Series | undefined =>
    typeof y === 'number' ? constant(key, y, label) : one(key, y, label)
  const target = props.target === undefined ? undefined : either('target', props.target, input.labels.target)
  const names =
    props.rangeLabels ??
    [input.labels.poor, input.labels.fair, input.labels.good].slice(
      3 - Math.min(3, props.ranges?.length ?? 0),
    )
  const ranges: Series[] = []
  const given = (props.ranges ?? []).slice(0, 3)
  given.forEach((r, i) => {
    const tone = 3 - given.length + i
    const s = either(`range-${i + 1}`, r, names[i] ?? `${i + 1}`)
    if (s) ranges.push({ ...s, paint: { fill: RANGE_FILL[tone] as string, bg: RANGE_BG[tone] as string } })
  })
  const series: Series[] = [
    value,
    ...(target ? [{ ...target, paint: INK, swatch: 'line' as const }] : []),
    ...ranges,
  ]
  const ys = series.flatMap((s) => s.points.map((p) => p.y).filter((v): v is number => v !== null))
  const extra: Extra = {
    points: new Map(series.map((s) => [s.key, new Map(s.points.map((p) => [p.x, p]))])),
    ranges: ranges.map((s) => s.key),
    target: !!target,
  }
  return {
    kind: 'bullet',
    series,
    dropped: [],
    extent: ys.length ? [Math.min(0, ...ys), Math.max(0, ...ys)] : null,
    zero: true,
    band: true,
    perRow: 1,
    swatch: 'block',
    extra,
    shape: (frame, xi, key) => geometry(frame, extra, xi, key),
    hit: (frame, fx, py) => {
      const band = frame.cat as BandScale
      const v = band.invert(frame.orientation === 'horizontal' ? py : fx)
      return v === undefined ? null : { xi: frame.xIndex(v), key: 'value' }
    },
  }
}

/** Sizes in a row: the grey ranges as thick as the row allows (28px at most), the bar a third of that. */
function sizes(frame: Frame) {
  const band = frame.cat as BandScale
  const px = frame.orientation === 'horizontal' ? band.bandwidth : band.bandwidth * frame.markWidth
  const range = Math.max(6, Math.min(28, px))
  return { range, bar: Math.max(4, Math.round(range / 3)) }
}

function geometry(frame: Frame, extra: Extra, xi: number, key: string): Shape | null {
  const x = frame.xs[xi]
  const p = x === undefined ? undefined : extra.points.get(key)?.get(x)
  if (x === undefined || !p || p.y === null) return null
  const band = frame.cat as BandScale
  const { range, bar } = sizes(frame)
  const t = key === 'value' ? bar : range
  const a = frame.val.map(0)
  const b = frame.val.map(p.y)
  if (key === 'target')
    return frame.orientation === 'horizontal'
      ? { kind: 'point', fx: b, y: band.centre(x), r: range * 0.4 }
      : { kind: 'point', fx: band.centre(x), y: b, r: range * 0.4 }
  if (frame.orientation === 'horizontal') {
    const c = band.centre(x)
    return { kind: 'hbar', fx0: a, fx1: b, y0: c - t / 2, y1: c + t / 2 }
  }
  return { kind: 'vbar', fx: band.centre(x), half: t / 2, y0: a, y1: b }
}

/**
 * Bullet rows: a measure as a thin bar over up to three grey ranges (poor, fair, good), with a
 * target tick. Best horizontal, one row a measure.
 */
export function Bullet<R>(_props: BulletProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const band = frame.cat as BandScale
  const horizontal = frame.orientation === 'horizontal'
  const { range, bar } = sizes(frame)
  const zero = frame.val.map(0)
  const rect = (x: XValue, v: number, t: number, cls: string, round: boolean) => {
    const end = frame.val.map(v)
    const r = round ? Math.min(4, t / 2) : 0
    if (horizontal) {
      const c = band.centre(x)
      const lo = Math.min(zero, end)
      return (
        <g className={cls}>
          <rect
            x={pct(lo)}
            y={num(c - t / 2)}
            width={pct(Math.abs(end - zero))}
            height={num(t)}
            rx={num(r)}
          />
          {r > 0 && (
            <svg x={pct(lo)} overflow="visible">
              <rect x="0" y={num(c - t / 2)} width={num(r)} height={num(t)} />
            </svg>
          )}
        </g>
      )
    }
    const top = Math.min(zero, end)
    return (
      <svg x={pct(band.centre(x))} overflow="visible" className={cls}>
        <rect x={num(-t / 2)} y={num(top)} width={num(t)} height={num(Math.abs(zero - end))} rx={num(r)} />
        {r > 0 && <rect x={num(-t / 2)} y={num(Math.max(zero, end) - r)} width={num(t)} height={num(r)} />}
      </svg>
    )
  }
  const ranges = layer.series.filter((s) => extra.ranges.includes(s.key)).reverse()
  const value = layer.series.find((s) => s.key === 'value')
  const target = layer.series.find((s) => s.key === 'target')
  return (
    <g data-layer="bullet">
      {frame.xs.map((x) => (
        <g key={String(x)}>
          {ranges.map((s) => {
            const p = extra.points.get(s.key)?.get(x)
            return p?.y == null ? null : <g key={s.key}>{rect(x, p.y, range, s.paint?.fill ?? '', false)}</g>
          })}
          {value &&
            (() => {
              const p = extra.points.get('value')?.get(x)
              return p?.y == null ? null : rect(x, p.y, bar, value.paint?.fill ?? 'fill-chart-1', true)
            })()}
          {target &&
            (() => {
              const p = extra.points.get('target')?.get(x)
              if (p?.y == null) return null
              const at = frame.val.map(p.y)
              return horizontal ? (
                <svg x={pct(at)} overflow="visible" className="fill-ink">
                  <rect
                    x="-1"
                    y={num(band.centre(x) - (range * 0.8) / 2)}
                    width="2"
                    height={num(range * 0.8)}
                  />
                </svg>
              ) : (
                <svg x={pct(band.centre(x))} overflow="visible" className="fill-ink">
                  <rect x={num(-(range * 0.8) / 2)} y={num(at - 1)} width={num(range * 0.8)} height="2" />
                </svg>
              )
            })()}
        </g>
      ))}
    </g>
  )
}

Bullet.chartLayer = { kind: 'bullet', prepare: prepareBullet } satisfies LayerDescriptor<BulletProps<unknown>>
