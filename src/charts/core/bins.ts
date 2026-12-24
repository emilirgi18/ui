import { niceStep } from './ticks.js'

export interface Bin {
  x0: number
  x1: number
}

/**
 * Bins of a nice width over the values: about `count` of them (default from the number of values,
 * 5 to 30), or exactly `width` wide. The first starts at a multiple of the width.
 */
export function bins(values: readonly number[], options: { count?: number; width?: number } = {}): Bin[] {
  const finite = values.filter(Number.isFinite)
  if (finite.length === 0) return []
  const lo = Math.min(...finite)
  const hi = Math.max(...finite)
  // every value the same: one bin from it
  if (lo === hi) return [{ x0: lo, x1: lo + (options.width && options.width > 0 ? options.width : 1) }]
  const count = options.count ?? Math.max(5, Math.min(30, Math.ceil(Math.log2(finite.length) + 1)))
  const width = options.width && options.width > 0 ? options.width : niceStep(hi - lo, count)
  const start = Math.floor(lo / width + 1e-9) * width
  const out: Bin[] = []
  for (let x = start, i = 0; x <= hi + width * 1e-9 && i < 1000; i++, x = start + i * width) {
    const x0 = round(x, width)
    out.push({ x0, x1: round(x + width, width) })
  }
  return out
}

/** How many values fall in each bin: [x0, x1), the last bin closed at its end. */
export function binCounts(values: readonly number[], bs: readonly Bin[]): number[] {
  const counts = bs.map(() => 0)
  const first = bs[0]
  if (!first) return counts
  const width = first.x1 - first.x0
  for (const v of values) {
    if (!Number.isFinite(v)) continue
    let i = Math.floor((v - first.x0) / width + 1e-9)
    if (i === bs.length && v <= (bs[bs.length - 1] as Bin).x1) i = bs.length - 1
    if (i >= 0 && i < bs.length) counts[i] = (counts[i] as number) + 1
  }
  return counts
}

// rounds to the width's decimals, so 0.1 + 0.2 is 0.3
const round = (v: number, width: number) => {
  const digits = Math.max(0, -Math.floor(Math.log10(width)) + 1)
  return Number(v.toFixed(Math.min(12, digits)))
}
