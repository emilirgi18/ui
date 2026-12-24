/**
 * Cuts a long run down per pixel column, keeping each column's first, lowest, highest and last
 * point (M4): a line through them covers exactly the pixels the whole run would, so nothing a reader
 * could see is lost. Items must be in x order; `fx` gives each one's place across (0–1).
 */
export function perColumn<T>(
  items: readonly T[],
  fx: (item: T) => number,
  y: (item: T) => number,
  columns: number,
): T[] {
  if (items.length <= columns * 4) return [...items]
  const out: T[] = []
  let column = -1
  let group: { i: number; item: T }[] = []
  const flush = () => {
    if (group.length === 0) return
    let lo = group[0] as { i: number; item: T }
    let hi = lo
    for (const g of group) {
      if (y(g.item) < y(lo.item)) lo = g
      if (y(g.item) > y(hi.item)) hi = g
    }
    const keep = new Map<number, T>()
    for (const g of [group[0], lo, hi, group[group.length - 1]]) if (g) keep.set(g.i, g.item)
    for (const [, item] of [...keep].sort((a, b) => a[0] - b[0])) out.push(item)
    group = []
  }
  items.forEach((item, i) => {
    const c = Math.min(columns - 1, Math.max(0, Math.floor(fx(item) * columns)))
    if (c !== column) {
      flush()
      column = c
    }
    group.push({ i, item })
  })
  flush()
  return out
}

/** Keeps one point per occupied cell of `size` px (later ones drawn over earlier ones are dropped). */
export function perCell<T>(
  items: readonly T[],
  fx: (item: T) => number,
  py: (item: T) => number,
  width: number,
  size: number,
): T[] {
  const seen = new Set<number>()
  const out: T[] = []
  const across = Math.max(1, Math.ceil(width / size))
  for (const item of items) {
    const c = Math.floor((fx(item) * width) / size)
    const r = Math.floor(py(item) / size)
    const k = r * across + c
    if (seen.has(k)) continue
    seen.add(k)
    out.push(item)
  }
  return out
}
