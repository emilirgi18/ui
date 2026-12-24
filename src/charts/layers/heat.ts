import { fill as fillText } from '../../lib/fill.js'
import { DIV_BG, DIV_FILL, SEQ_BG, SEQ_FILL } from '../colors.js'
import { numberFormatter } from '../core/format.js'
import type { BandScale } from '../core/scale.js'
import { niceStep } from '../core/ticks.js'
import type { NumberFormat, Series, XValue } from '../core/types.js'
import type { Frame, LegendItem, Prepared, Shape } from '../frame/types.js'

/** How values become cell colours: steps of the sequential ramp, or of the diverging pair. */
export interface CellScale {
  stepOf: (v: number) => { fill: string; bg: string }
  legend: LegendItem[]
}

// the smallest of 1, 2, 2.5 and 5 times a power of ten at least v
const niceUp = (v: number) => {
  if (!(v > 0)) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  return ([1, 2, 2.5, 5, 10].find((m) => m * p >= v - 1e-12) ?? 10) * p
}

export function cellScale(
  values: readonly number[],
  locale: string,
  format: NumberFormat | undefined,
  midpoint: number | undefined,
  between: string,
): CellScale {
  const f = numberFormatter(locale, format)
  const lo = values.length ? Math.min(...values) : 0
  const hi = values.length ? Math.max(...values) : 1
  if (midpoint !== undefined) {
    // three steps each way from a grey midpoint, as wide as the farthest value needs
    const step = niceUp(Math.max(Math.abs(lo - midpoint), Math.abs(hi - midpoint)) / 3)
    const index = (v: number) => {
      const d = v - midpoint
      return 3 + Math.sign(d) * Math.min(3, Math.ceil(Math.abs(d) / step - 1e-9))
    }
    const range = (k: number) => {
      const a = midpoint + Math.sign(k) * (Math.abs(k) - 1) * step
      const b = midpoint + k * step
      return k === 0 ? f(midpoint) : fillText(between, { from: f(Math.min(a, b)), to: f(Math.max(a, b)) })
    }
    return {
      stepOf: (v) => ({ fill: DIV_FILL[index(v)] as string, bg: DIV_BG[index(v)] as string }),
      legend: [-3, -2, -1, 0, 1, 2, 3].map((k) => ({
        key: `step${k}`,
        label: range(k),
        bg: DIV_BG[3 + k] as string,
        swatch: 'block' as const,
      })),
    }
  }
  // nice steps over the values, coloured light to dark across the ramp's seven
  const width = lo === hi ? 1 : niceStep(hi - lo, 5)
  const start = Math.floor(lo / width + 1e-9) * width
  const count = Math.max(1, Math.min(7, Math.ceil((hi - start) / width + 1e-9) || 1))
  const tone = (i: number) => (count === 1 ? 4 : Math.round(1 + (i * 6) / (count - 1)))
  const bin = (v: number) => Math.max(0, Math.min(count - 1, Math.floor((v - start) / width + 1e-9)))
  return {
    stepOf: (v) => ({ fill: SEQ_FILL[tone(bin(v))] as string, bg: SEQ_BG[tone(bin(v))] as string }),
    legend: Array.from({ length: count }, (_, i) => ({
      key: `step${i}`,
      label: `${f(start + i * width)}–${f(start + (i + 1) * width)}`,
      bg: SEQ_BG[tone(i)] as string,
      swatch: 'block' as const,
    })),
  }
}

/** A row's top and height in px: the plot's height shared between the rows. */
export const rowBox = (frame: Frame, rows: number, i: number) => {
  const h = (frame.bottom - frame.top) / Math.max(1, rows)
  return { y: frame.top + i * h, h }
}

/** The geometry every cell layer shares: outlines, the pointer, the readout's colour. */
export function cellParts(series: Series[], scale: CellScale): Pick<Prepared, 'shape' | 'hit' | 'paintAt'> {
  const rowOf = new Map(series.map((s, i) => [s.key, i]))
  const valueAt = (key: string, x: XValue | undefined) =>
    x === undefined ? undefined : series.find((s) => s.key === key)?.points.find((p) => p.x === x)?.y
  return {
    shape: (frame, xi, key): Shape | null => {
      const x = frame.xs[xi]
      const i = rowOf.get(key)
      if (x === undefined || i === undefined || valueAt(key, x) == null) return null
      const band = frame.cat as BandScale
      const { y, h } = rowBox(frame, series.length, i)
      return { kind: 'hbar', fx0: band.map(x), fx1: band.map(x) + band.bandwidth, y0: y, y1: y + h }
    },
    hit: (frame, fx, py) => {
      const v = (frame.cat as BandScale).invert(fx)
      if (v === undefined || !series.length) return null
      const h = (frame.bottom - frame.top) / series.length
      const i = Math.max(0, Math.min(series.length - 1, Math.floor((py - frame.top) / h)))
      return { xi: frame.xIndex(v), key: series[i]?.key }
    },
    paintAt: (key, x) => {
      const y = valueAt(key, x)
      return y == null ? undefined : scale.stepOf(y).bg
    },
  }
}
