import type { Series, XValue } from './types.js'

export interface IndexOptions {
  /** The x whose value becomes the base; the first value when left out. */
  at?: XValue
  /** What the base value is drawn as: 100 by default, 1 for ratios. */
  base?: number
}

/**
 * `index`: every series as a share of its own base value, so measures of different size share one
 * axis fairly. A series whose base is missing, zero or below can't be indexed: it is left out and
 * named in `dropped`, and its values stay in the table.
 */
export function rebase(
  series: readonly Series[],
  options: IndexOptions = {},
): { series: Series[]; dropped: Series[] } {
  const base = options.base ?? 100
  const kept: Series[] = []
  const dropped: Series[] = []
  for (const s of series) {
    const at =
      options.at === undefined
        ? s.points.find((p) => p.value !== null)
        : s.points.find((p) => p.x === options.at || String(p.x) === String(options.at))
    const start = at?.value ?? null
    if (start === null || start <= 0) {
      dropped.push(s)
      continue
    }
    kept.push({
      ...s,
      points: s.points.map((p) => ({ ...p, y: p.value === null ? null : (p.value / start) * base })),
    })
  }
  return { series: kept, dropped }
}
