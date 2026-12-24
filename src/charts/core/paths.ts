/** A coordinate for an attribute: three decimals at most, no float noise, the same everywhere. */
export function num(v: number): string {
  const r = Math.round(v * 1000) / 1000
  return Object.is(r, -0) ? '0' : String(r)
}

/** A percentage for an x attribute from a fraction of the width. */
export const pct = (fraction: number) => `${num(fraction * 100)}%`

export type Curve = 'linear' | 'smooth' | 'step'
type Pt = readonly [number, number]

const sign = (x: number) => (x < 0 ? -1 : 1)

/** Monotone cubic tangents (Fritsch–Carlson, as d3's monotoneX): the curve never overshoots a value. */
function tangents(p: readonly Pt[]): number[] {
  const n = p.length
  const m = new Array<number>(n).fill(0)
  const slope = (i: number) => {
    const [x0, y0] = p[i] as Pt
    const [x1, y1] = p[i + 1] as Pt
    return x1 === x0 ? 0 : (y1 - y0) / (x1 - x0)
  }
  for (let i = 1; i < n - 1; i++) {
    const h0 = (p[i] as Pt)[0] - (p[i - 1] as Pt)[0]
    const h1 = (p[i + 1] as Pt)[0] - (p[i] as Pt)[0]
    const s0 = slope(i - 1)
    const s1 = slope(i)
    const q = h0 + h1 === 0 ? 0 : (s0 * h1 + s1 * h0) / (h0 + h1)
    m[i] = (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(q)) || 0
  }
  if (n > 1) {
    m[0] = (3 * slope(0) - (m[1] ?? 0)) / 2
    m[n - 1] = (3 * slope(n - 2) - (m[n - 2] ?? 0)) / 2
  }
  return m
}

/** The path through points, one unbroken run (split runs at gaps before calling). */
export function linePath(points: readonly Pt[], curve: Curve = 'linear', move = true): string {
  if (points.length === 0) return ''
  const [x0, y0] = points[0] as Pt
  let d = move ? `M${num(x0)},${num(y0)}` : `L${num(x0)},${num(y0)}`
  if (curve === 'step') {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i] as Pt
      d += `H${num(x)}V${num(y)}`
    }
    return d
  }
  if (curve === 'smooth' && points.length > 2) {
    const m = tangents(points)
    for (let i = 1; i < points.length; i++) {
      const [xa, ya] = points[i - 1] as Pt
      const [xb, yb] = points[i] as Pt
      const dx = (xb - xa) / 3
      d += `C${num(xa + dx)},${num(ya + dx * (m[i - 1] ?? 0))},${num(xb - dx)},${num(yb - dx * (m[i] ?? 0))},${num(xb)},${num(yb)}`
    }
    return d
  }
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i] as Pt
    d += `L${num(x)},${num(y)}`
  }
  return d
}

/** A filled band between an upper run and a lower run over the same xs (the lower given left to right). */
export function areaPath(upper: readonly Pt[], lower: readonly Pt[], curve: Curve = 'linear'): string {
  if (upper.length === 0) return ''
  const back = [...lower].reverse()
  if (curve !== 'step' || back.length === 0)
    return `${linePath(upper, curve)}${linePath(back, curve, false)}Z`
  // walking a step-after edge backwards: each value holds from its own x to the next one's, so go
  // up or down first, then across
  const [x0, y0] = back[0] as Pt
  let d = `${linePath(upper, 'step')}L${num(x0)},${num(y0)}`
  for (let i = 1; i < back.length; i++) {
    const [x, y] = back[i] as Pt
    d += `V${num(y)}H${num(x)}`
  }
  return `${d}Z`
}

/** Splits points at gaps (null) into runs; with `connect`, drops the gaps instead. */
export function runs<T>(items: readonly T[], isGap: (item: T) => boolean, connect = false): T[][] {
  if (connect) return [items.filter((i) => !isGap(i))].filter((r) => r.length > 0)
  const out: T[][] = []
  let run: T[] = []
  for (const item of items) {
    if (isGap(item)) {
      if (run.length) out.push(run)
      run = []
    } else run.push(item)
  }
  if (run.length) out.push(run)
  return out
}

/**
 * An annular sector from angle a0 to a1 (radians, clockwise from 12 o'clock), radii r0 (0 for a pie)
 * to r1, around 0,0, with `pad` px of gap on each side.
 */
export function arcPath(a0: number, a1: number, r0: number, r1: number, pad = 0): string {
  const full = a1 - a0 >= Math.PI * 2 - 1e-9
  const point = (a: number, r: number) => [Math.sin(a) * r, -Math.cos(a) * r] as const
  if (full) {
    const outer = `M0,${num(-r1)}A${num(r1)},${num(r1)} 0 1 1 0,${num(r1)}A${num(r1)},${num(r1)} 0 1 1 0,${num(-r1)}Z`
    return r0 > 0
      ? `${outer}M0,${num(-r0)}A${num(r0)},${num(r0)} 0 1 0 0,${num(r0)}A${num(r0)},${num(r0)} 0 1 0 0,${num(-r0)}Z`
      : outer
  }
  const po = r1 > 0 ? pad / r1 : 0
  const pi = r0 > 0 ? pad / r0 : 0
  const s1 = Math.min(a0 + po, (a0 + a1) / 2)
  const e1 = Math.max(a1 - po, (a0 + a1) / 2)
  const large = e1 - s1 > Math.PI ? 1 : 0
  const [ox0, oy0] = point(s1, r1)
  const [ox1, oy1] = point(e1, r1)
  let d = `M${num(ox0)},${num(oy0)}A${num(r1)},${num(r1)} 0 ${large} 1 ${num(ox1)},${num(oy1)}`
  if (r0 > 0) {
    const s0 = Math.min(a0 + pi, (a0 + a1) / 2)
    const e0 = Math.max(a1 - pi, (a0 + a1) / 2)
    const [ix1, iy1] = point(e0, r0)
    const [ix0, iy0] = point(s0, r0)
    d += `L${num(ix1)},${num(iy1)}A${num(r0)},${num(r0)} 0 ${e0 - s0 > Math.PI ? 1 : 0} 0 ${num(ix0)},${num(iy0)}Z`
  } else {
    const mid = (a0 + a1) / 2
    const r = a1 - a0 < Math.PI ? Math.min(r1 / 2, pad / Math.sin((a1 - a0) / 2 || 1)) : 0
    const [cx, cy] = point(mid, r)
    d += `L${num(cx)},${num(cy)}Z`
  }
  return d
}
