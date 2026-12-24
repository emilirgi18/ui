/** The value at quantile p (0–1) of sorted values, interpolated between neighbours (as spreadsheets do). */
export function quantile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return Number.NaN
  const at = (sorted.length - 1) * p
  const lo = Math.floor(at)
  const hi = Math.ceil(at)
  const a = sorted[lo] as number
  const b = sorted[hi] as number
  return a + (b - a) * (at - lo)
}

export interface BoxStats {
  q1: number
  median: number
  q3: number
  /** The lowest and highest values within 1.5× the spread of the middle half from the box. */
  low: number
  high: number
  outliers: number[]
  count: number
}

/** A box plot's numbers: quartiles, whiskers at 1.5 × IQR (to the last value inside), outliers. */
export function boxStats(values: readonly number[]): BoxStats | null {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (sorted.length === 0) return null
  const q1 = quantile(sorted, 0.25)
  const median = quantile(sorted, 0.5)
  const q3 = quantile(sorted, 0.75)
  const reach = 1.5 * (q3 - q1)
  const inside = sorted.filter((v) => v >= q1 - reach && v <= q3 + reach)
  return {
    q1,
    median,
    q3,
    low: inside[0] ?? q1,
    high: inside[inside.length - 1] ?? q3,
    outliers: sorted.filter((v) => v < q1 - reach || v > q3 + reach),
    count: sorted.length,
  }
}

/** The least-squares line through the points: y = a + b·x, or null with fewer than two distinct x. */
export function leastSquares(
  points: readonly (readonly [number, number])[],
): { a: number; b: number } | null {
  const ps = points.filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
  const n = ps.length
  if (n < 2) return null
  const mx = ps.reduce((s, [x]) => s + x, 0) / n
  const my = ps.reduce((s, [, y]) => s + y, 0) / n
  let sxx = 0
  let sxy = 0
  for (const [x, y] of ps) {
    sxx += (x - mx) ** 2
    sxy += (x - mx) * (y - my)
  }
  if (sxx === 0) return null
  const b = sxy / sxx
  return { a: my - b * mx, b }
}

/**
 * Sideways offsets for dots along one axis, so none overlap, closest to the middle first and with
 * no randomness: each dot, in order of position, takes the nearest free place 0, +d, −d, +2d, ….
 * `pos` are the dots' positions in px along the axis; `d` the space a dot needs; offsets never
 * pass ±`max` (dots past that overlap, as in a crowded group).
 */
export function swarm(pos: readonly number[], d: number, max: number): number[] {
  const order = pos.map((p, i) => [p, i] as const).sort((a, b) => a[0] - b[0])
  const placed: { p: number; o: number }[] = []
  const out = pos.map(() => 0)
  let from = 0
  for (const [p, i] of order) {
    while (from < placed.length && (placed[from] as { p: number }).p < p - d) from++
    const near = placed.slice(from)
    let offset = 0
    for (let k = 0; k < 400; k++) {
      const candidate = k === 0 ? 0 : Math.ceil(k / 2) * d * (k % 2 ? 1 : -1)
      if (Math.abs(candidate) > max) {
        offset = Math.max(-max, Math.min(max, candidate))
        break
      }
      const clash = near.some((q) => Math.hypot(q.p - p, q.o - candidate) < d - 1e-6)
      if (!clash) {
        offset = candidate
        break
      }
    }
    placed.push({ p, o: offset })
    out[i] = offset
  }
  return out
}
