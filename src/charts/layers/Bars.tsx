'use client'
import { warnOnce } from '../../lib/warn.js'
import { cx, DIV_BG, DIV_FILL, paintOf } from '../colors.js'
import { numberFormatter } from '../core/format.js'
import { num, pct } from '../core/paths.js'
import { rebase } from '../core/rebase.js'
import { foldSeries, seriesFrom, xValues } from '../core/rows.js'
import type { BandScale } from '../core/scale.js'
import { divergingTones, stack, type Segment } from '../core/stack.js'
import { textWidth } from '../core/text.js'
import type { Accessor, Aggregate, Point, Series, XValue, YInput } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { Frame, Hit, LayerDescriptor, LayerInput, Prepared, Shape } from '../frame/types.js'

export type BarLayout = 'grouped' | 'stacked' | 'percent' | 'diverging'

export interface BarsProps<R> {
  /** The value field, several fields (one series each), or series objects. */
  y: YInput<R>
  /** Splits long rows into one series per value of this field. */
  seriesBy?: Accessor<R>
  /** How rows with the same x in one series combine: sum (the default), mean, min, max or last. */
  aggregate?: Aggregate
  /**
   * `grouped` side by side; `stacked` on top of each other; `percent` each bar to 100%; `diverging`
   * ordered answers around a neutral middle (disagree → agree).
   */
  layout?: BarLayout
  /** Each bar's value at its end. */
  valueLabels?: boolean
}

interface Extra {
  layout: BarLayout
  segments: Map<string, Map<XValue, Segment>> | null
  points: Map<string, Map<XValue, Point>>
  /** Per x, the stack's outer ends (to round only those). */
  ends: Map<XValue, { hi: string | undefined; lo: string | undefined }>
  valueLabels: boolean
}

const LABEL = 12

function prepareBars(props: BarsProps<unknown>, input: LayerInput): Prepared {
  const layout = props.layout ?? 'grouped'
  let series = seriesFrom({
    data: input.data,
    x: input.x,
    xKind: input.xKind,
    timeZone: input.timeZone,
    y: props.y,
    seriesBy: props.seriesBy,
    aggregate: props.aggregate,
  })
  if (layout !== 'diverging') series = foldSeries(series, input.maxSeries, input.labels.other)
  let dropped: Series[] = []
  if (input.index && layout === 'grouped') ({ series, dropped } = rebase(series, input.index))
  else if (input.index)
    warnOnce(
      '`index` applies to grouped bars, lines and unstacked areas; stacked bars are drawn as they are.',
    )
  const xs = xValues(series, input.xKind)
  let segments: Extra['segments'] = null
  let extent: [number, number] | null
  if (layout === 'grouped') {
    const ys = series.flatMap((s) => s.points.map((p) => p.y).filter((v): v is number => v !== null))
    extent = ys.length ? [Math.min(0, ...ys), Math.max(0, ...ys)] : null
  } else {
    const stacked = stack(series, xs, layout)
    segments = stacked.segments
    extent = stacked.extent
    if (layout === 'percent') {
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
    if (layout === 'diverging') {
      const tones = divergingTones(series.length)
      series = series.map((s, i) => {
        const t = tones[i] ?? 3
        return { ...s, paint: { fill: DIV_FILL[t] as string, bg: DIV_BG[t] as string } }
      })
    }
  }
  const ends = new Map<XValue, { hi: string | undefined; lo: string | undefined }>()
  if (segments)
    for (const x of xs) {
      let hi: [string, number] | undefined
      let lo: [string, number] | undefined
      for (const s of series) {
        const seg = segments.get(s.key)?.get(x)
        if (!seg || seg.y1 === seg.y0) continue
        if (seg.y1 > 0 && (!hi || seg.y1 >= hi[1])) hi = [s.key, seg.y1]
        if (seg.y0 < 0 && (!lo || seg.y0 <= lo[1])) lo = [s.key, seg.y0]
      }
      ends.set(x, { hi: hi?.[0], lo: lo?.[0] })
    }
  const extra: Extra = {
    layout,
    segments,
    points: new Map(series.map((s) => [s.key, new Map(s.points.map((p) => [p.x, p]))])),
    ends,
    valueLabels: !!props.valueLabels && layout === 'grouped',
  }
  return {
    kind: 'bars',
    series,
    dropped,
    extent,
    zero: true,
    band: true,
    swatch: 'block',
    stacked: layout !== 'grouped',
    extra,
    axis:
      layout === 'percent'
        ? { format: { style: 'percent', maximumFractionDigits: 0 } }
        : layout === 'diverging'
          ? { abs: true }
          : undefined,
    room: extra.valueLabels
      ? input.orientation === 'vertical'
        ? { top: LABEL + 6 }
        : { right: widestValue(series, input) + 10 }
      : undefined,
    shape: (frame, xi, key) => bar(frame, extra, series, xi, key)?.shape ?? null,
    hit: (frame, fx, py) => hit(frame, extra, series, fx, py),
  }
}

function widestValue(series: Series[], input: LayerInput): number {
  let w = 0
  for (const s of series) {
    const f = numberFormatter(input.locale, s.format ?? input.format)
    for (const p of s.points) if (p.value !== null) w = Math.max(w, textWidth(f(p.value), LABEL))
  }
  return w
}

export interface Bar {
  shape: Extract<Shape, { kind: 'vbar' | 'hbar' }>
  /** Which end is the data end, drawn round: the far end from zero, or none inside a stack. */
  round: 'end' | 'none'
  /** The bar runs towards smaller values (below zero, or left). */
  negative: boolean
  thickness: number
}

function bar(frame: Frame, extra: Extra, series: Series[], xi: number, key: string): Bar | null {
  const x = frame.xs[xi]
  if (x === undefined) return null
  const band = frame.cat as BandScale
  const k = series.findIndex((s) => s.key === key)
  if (k < 0 || band.index(x) < 0) return null
  const grouped = extra.layout === 'grouped'
  const n = grouped ? series.length : 1
  let seg: Segment | undefined
  if (grouped) {
    const p = extra.points.get(key)?.get(x)
    if (!p || p.y === null) return null
    seg = { y0: 0, y1: p.y }
  } else seg = extra.segments?.get(key)?.get(x)
  if (!seg || (seg.y0 === seg.y1 && !grouped)) return null
  const sub = band.bandwidth / n
  const centre = band.map(x) + sub * ((grouped ? k : 0) + 0.5)
  const vertical = frame.orientation === 'vertical'
  const subPx = vertical ? sub * frame.markWidth : sub
  const thickness = Math.max(2, Math.min(24, subPx - (n > 1 ? 2 : 0)))
  const diverging = extra.layout === 'diverging'
  const negative = diverging ? k < series.length / 2 - 0.5 : grouped ? seg.y1 < 0 : seg.y1 <= 0 && seg.y0 < 0
  const end = extra.ends.get(x)
  const round: Bar['round'] = (
    diverging ? k === 0 || k === series.length - 1 : grouped || (negative ? end?.lo === key : end?.hi === key)
  )
    ? 'end'
    : 'none'
  const a = frame.val.map(seg.y0)
  const b = frame.val.map(seg.y1)
  const shape: Bar['shape'] = vertical
    ? { kind: 'vbar', fx: centre, half: thickness / 2, y0: a, y1: b }
    : { kind: 'hbar', fx0: a, fx1: b, y0: centre - thickness / 2, y1: centre + thickness / 2 }
  return { shape, round, negative, thickness }
}

function hit(frame: Frame, extra: Extra, series: Series[], fx: number, py: number): Hit | null {
  const band = frame.cat as BandScale
  const vertical = frame.orientation === 'vertical'
  const along = vertical ? fx : py
  const across = vertical ? py : fx
  const v = band.invert(along)
  if (v === undefined || series.length === 0) return null
  const xi = frame.xIndex(v)
  if (extra.layout === 'grouped') {
    const rel = (along - band.map(v)) / (band.bandwidth || 1)
    const k = Math.max(0, Math.min(series.length - 1, Math.floor(rel * series.length)))
    return { xi, key: series[k]?.key }
  }
  const value = frame.val.invert(across)
  let best: string | undefined
  let gap = Infinity
  for (const s of series) {
    const seg = extra.segments?.get(s.key)?.get(v)
    if (!seg || seg.y0 === seg.y1) continue
    const d = value < seg.y0 ? seg.y0 - value : value > seg.y1 ? value - seg.y1 : 0
    if (d < gap) [best, gap] = [s.key, d]
  }
  return { xi, key: best }
}

/** One bar: a rect with a 4px round data end and a square end at the baseline. */
export function BarMark({ b, className }: { b: Bar; className: string }) {
  const { shape } = b
  if (shape.kind === 'vbar') {
    const top = Math.min(shape.y0, shape.y1)
    const bottom = Math.max(shape.y0, shape.y1)
    const h = Math.max(0, bottom - top - (b.round === 'none' ? 2 : 1))
    const y = b.negative || b.round === 'none' ? top + 1 : top
    const r = b.round === 'end' ? Math.min(4, shape.half, h / 2) : 0
    const w = shape.half * 2
    return (
      <svg x={pct(shape.fx)} overflow="visible" className={className}>
        <rect x={num(-shape.half)} y={num(y)} width={num(w)} height={num(h)} rx={num(r)} />
        {r > 0 && (
          <rect x={num(-shape.half)} y={num(b.negative ? y : y + h - r)} width={num(w)} height={num(r)} />
        )}
      </svg>
    )
  }
  const a = Math.min(shape.fx0, shape.fx1)
  const z = Math.max(shape.fx0, shape.fx1)
  const h = shape.y1 - shape.y0
  const r = b.round === 'end' ? Math.min(4, h / 2) : 0
  return (
    <g className={className}>
      <rect x={pct(a)} y={num(shape.y0)} width={pct(z - a)} height={num(h)} rx={num(r)} />
      {r > 0 && (
        <svg x={pct(b.negative ? z : a)} overflow="visible">
          <rect x={num(b.negative ? -r : 0)} y={num(shape.y0)} width={num(r)} height={num(h)} />
        </svg>
      )}
      {b.round === 'none' && (
        <svg x={pct(z)} overflow="visible">
          <rect x="-2" y={num(shape.y0)} width="2" height={num(h)} className="fill-surface" />
        </svg>
      )}
    </g>
  )
}

/**
 * Bars over the chart's categories: grouped, stacked, 100% or diverging; vertical or horizontal (the
 * chart's `orientation`). Each bar at most 24px thick, with a 4px round data end.
 */
export function Bars<R>(_props: BarsProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const vertical = frame.orientation === 'vertical'
  const below = (v: number) => v < 0
  return (
    <g data-layer="bars">
      {layer.series.map((s) => {
        const paint = paintOf(s)
        return (
          <g key={s.key} className={paint.fill}>
            {frame.xs.map((x, xi) => {
              const b = bar(frame, extra, layer.series, xi, s.key)
              if (!b) return null
              const p = extra.points.get(s.key)?.get(x)
              const label = extra.valueLabels && p ? frame.format(s.key)(p.value ?? 0) : null
              const fits =
                label !== null &&
                (vertical ? textWidth(label, LABEL) <= b.thickness + 14 || layer.series.length === 1 : true)
              return (
                <g key={String(x)}>
                  <BarMark b={b} className="" />
                  {fits && label !== null && b.shape.kind === 'vbar' && (
                    <svg x={pct(b.shape.fx)} overflow="visible">
                      <text
                        y={num(
                          below(p?.y ?? 0)
                            ? Math.max(b.shape.y0, b.shape.y1) + LABEL + 2
                            : Math.min(b.shape.y0, b.shape.y1) - 5,
                        )}
                        textAnchor="middle"
                        fontSize={LABEL}
                        className="fill-ink tabular-nums"
                        suppressHydrationWarning
                      >
                        {label}
                      </text>
                    </svg>
                  )}
                  {fits && label !== null && b.shape.kind === 'hbar' && (
                    <svg
                      x={pct(
                        below(p?.y ?? 0)
                          ? Math.min(b.shape.fx0, b.shape.fx1)
                          : Math.max(b.shape.fx0, b.shape.fx1),
                      )}
                      overflow="visible"
                    >
                      <text
                        x={below(p?.y ?? 0) ? -5 : 5}
                        y={num((b.shape.y0 + b.shape.y1) / 2)}
                        dy="0.32em"
                        textAnchor={below(p?.y ?? 0) ? 'end' : 'start'}
                        fontSize={LABEL}
                        className={cx('fill-ink tabular-nums')}
                        suppressHydrationWarning
                      >
                        {label}
                      </text>
                    </svg>
                  )}
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

Bars.chartLayer = { kind: 'bars', prepare: prepareBars } satisfies LayerDescriptor<BarsProps<unknown>>
