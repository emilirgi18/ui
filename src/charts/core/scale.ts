import { linearTicks, logTicks } from './ticks.js'
import type { XValue } from './types.js'

/** A number scale: maps its domain onto a range (fractions of the width, or pixels). */
export interface NumberScale {
  kind: 'linear' | 'log' | 'time'
  domain: [number, number]
  range: [number, number]
  map(value: number): number
  invert(position: number): number
  ticks(count: number): number[]
}

/** A category scale: each value gets a band (or, for `point`, a position). */
export interface BandScale {
  kind: 'band' | 'point'
  domain: XValue[]
  range: [number, number]
  /** The start of the value's band (`band`), or its position (`point`). */
  map(value: XValue): number
  /** The centre of the value's band. */
  centre(value: XValue): number
  index(value: XValue): number
  /** The value whose band holds the position, or the nearest. */
  invert(position: number): XValue | undefined
  bandwidth: number
  step: number
}

export type Scale = NumberScale | BandScale

export function linearScale(domain: [number, number], range: [number, number]): NumberScale {
  const [d0, d1] = domain
  const [r0, r1] = range
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0)
  return {
    kind: 'linear',
    domain,
    range,
    map: (v) => (k === 0 ? (r0 + r1) / 2 : r0 + (v - d0) * k),
    invert: (r) => (k === 0 ? d0 : d0 + (r - r0) / k),
    ticks: (count) => linearTicks(Math.min(d0, d1), Math.max(d0, d1), count),
  }
}

export function logScale(domain: [number, number], range: [number, number]): NumberScale {
  const [d0, d1] = domain.map((d) => Math.log10(Math.max(d, Number.MIN_VALUE))) as [number, number]
  const inner = linearScale([d0, d1], range)
  return {
    kind: 'log',
    domain,
    range,
    map: (v) => (v > 0 ? inner.map(Math.log10(v)) : NaN),
    invert: (r) => 10 ** inner.invert(r),
    ticks: () => logTicks(Math.min(...domain), Math.max(...domain)),
  }
}

/** A time scale is linear over epoch milliseconds; its ticks come from `timeTicks`. */
export function timeScale(domain: [number, number], range: [number, number]): NumberScale {
  return { ...linearScale(domain, range), kind: 'time' }
}

const keyOf = (v: XValue) => (typeof v === 'number' ? `n${v}` : `s${v}`)

export function bandScale(
  values: XValue[],
  range: [number, number],
  paddingInner = 0.2,
  paddingOuter = 0.1,
): BandScale {
  const n = values.length
  const [r0, r1] = range
  const index = new Map(values.map((v, i) => [keyOf(v), i]))
  const step = (r1 - r0) / Math.max(1, n - paddingInner + paddingOuter * 2)
  const start = r0 + (r1 - r0 - step * (n - paddingInner)) / 2
  const bandwidth = step * (1 - paddingInner)
  const at = (v: XValue) => index.get(keyOf(v)) ?? -1
  return {
    kind: 'band',
    domain: values,
    range,
    map: (v) => start + step * Math.max(0, at(v)),
    centre: (v) => start + step * Math.max(0, at(v)) + bandwidth / 2,
    index: at,
    invert: (r) => {
      if (n === 0) return undefined
      const i = Math.min(n - 1, Math.max(0, Math.floor((r - start + (step - bandwidth) / 2) / step)))
      return values[i]
    },
    bandwidth,
    step,
  }
}

export function pointScale(values: XValue[], range: [number, number], padding = 0.5): BandScale {
  const n = values.length
  const [r0, r1] = range
  const index = new Map(values.map((v, i) => [keyOf(v), i]))
  const step = (r1 - r0) / Math.max(1, n - 1 + padding * 2)
  const start = r0 + step * padding
  const at = (v: XValue) => index.get(keyOf(v)) ?? -1
  const pos = (v: XValue) => (n === 1 ? (r0 + r1) / 2 : start + step * Math.max(0, at(v)))
  return {
    kind: 'point',
    domain: values,
    range,
    map: pos,
    centre: pos,
    index: at,
    invert: (r) =>
      n === 0 ? undefined : values[Math.min(n - 1, Math.max(0, Math.round((r - start) / step)))],
    bandwidth: 0,
    step,
  }
}

export const isBand = (s: Scale): s is BandScale => s.kind === 'band' || s.kind === 'point'
