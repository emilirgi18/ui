import type { Series, XValue } from './types.js'

export type StackMode = 'stacked' | 'percent' | 'diverging'

export interface Segment {
  y0: number
  y1: number
}

/**
 * Stacks series per x. `stacked`: values above zero stack up, below zero down. `percent`: each x's
 * values as shares of its total (0–1). `diverging`: series in order around a neutral middle, the
 * first half left of zero, the last half right, a middle series centred on zero (disagree → agree).
 */
export function stack(
  series: readonly Series[],
  xs: readonly XValue[],
  mode: StackMode,
): { segments: Map<string, Map<XValue, Segment>>; extent: [number, number] } {
  const segments = new Map<string, Map<XValue, Segment>>(series.map((s) => [s.key, new Map()]))
  const values = series.map((s) => new Map(s.points.map((p) => [p.x, p.value ?? 0])))
  let lo = 0
  let hi = 0
  const n = series.length
  const half = Math.floor(n / 2)
  const middle = n % 2 === 1 ? half : -1
  for (const x of xs) {
    const raw = values.map((m) => m.get(x) ?? 0)
    const total = raw.reduce((a, v) => a + Math.abs(v), 0)
    const vs = mode === 'percent' ? raw.map((v) => (total ? v / total : 0)) : raw
    if (mode === 'diverging') {
      const leftSum =
        vs.slice(0, half).reduce((a, v) => a + Math.abs(v), 0) +
        (middle >= 0 ? Math.abs(vs[middle] ?? 0) / 2 : 0)
      let at = -leftSum
      vs.forEach((v, i) => {
        const seg = { y0: at, y1: at + Math.abs(v) }
        at = seg.y1
        segments.get((series[i] as Series).key)?.set(x, seg)
      })
      lo = Math.min(lo, -leftSum)
      hi = Math.max(hi, at)
      continue
    }
    let up = 0
    let down = 0
    vs.forEach((v, i) => {
      const seg = v >= 0 ? { y0: up, y1: (up += v) } : { y0: (down += v), y1: down - v }
      segments.get((series[i] as Series).key)?.set(x, seg)
    })
    lo = Math.min(lo, down)
    hi = Math.max(hi, up)
  }
  return { segments, extent: [lo, hi] }
}

/** Diverging ramp steps (0 = strongest below, 3 = the grey middle, 6 = strongest above) for n ordered series. */
export function divergingTones(n: number): number[] {
  const k = Math.min(3, Math.floor(n / 2))
  const left = Array.from({ length: k }, (_, i) => 3 - k + i)
  const right = Array.from({ length: k }, (_, i) => 4 + i)
  return n % 2 === 1 ? [...left, 3, ...right] : [...left, ...right]
}
