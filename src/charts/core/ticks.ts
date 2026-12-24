const E10 = Math.sqrt(50)
const E5 = Math.sqrt(10)
const E2 = Math.SQRT2

/** A round step (1, 2 or 5 × 10^k) that splits `span` into about `count` parts. */
export function niceStep(span: number, count: number): number {
  if (!(span > 0)) return 1
  const raw = span / Math.max(1, count)
  const power = 10 ** Math.floor(Math.log10(raw))
  const f = raw / power
  return (f >= E10 ? 10 : f >= E5 ? 5 : f >= E2 ? 2 : 1) * power
}

/** k × step without float noise (0.1 × 3 is 0.3, not 0.30000000000000004). */
function times(k: number, step: number): number {
  if (step >= 1) return k * step
  const inverse = Math.round(1 / step)
  return Math.abs(inverse * step - 1) < 1e-9 ? k / inverse : +(k * step).toPrecision(12)
}

/** Round ticks from `min` to `max`, about `count` of them. */
export function linearTicks(min: number, max: number, count: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return []
  if (min === max) return [min]
  const step = niceStep(max - min, count)
  const start = Math.ceil(min / step - 1e-9)
  const end = Math.floor(max / step + 1e-9)
  const ticks: number[] = []
  for (let k = start; k <= end; k++) ticks.push(times(k, step) || 0)
  return ticks
}

/** Widens a domain to round ends. A single value widens to include zero, or to [0, 1] for zero. */
export function niceDomain(min: number, max: number, count: number): [number, number] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1]
  if (min === max) {
    if (min === 0) return [0, 1]
    ;[min, max] = min > 0 ? [0, min] : [min, 0]
  }
  // one pass: a second at the rounded range can double it (-42…82 would become -100…100)
  const step = niceStep(max - min, count)
  return [times(Math.floor(min / step + 1e-9), step) || 0, times(Math.ceil(max / step - 1e-9), step) || 0]
}

/** Powers of ten across the domain, with 2 and 5 between them when it spans few decades. */
export function logTicks(min: number, max: number): number[] {
  if (!(min > 0) || !(max > 0)) return []
  const lo = Math.floor(Math.log10(min) + 1e-9)
  const hi = Math.ceil(Math.log10(max) - 1e-9)
  const between = hi - lo < 3 ? [1, 2, 5] : [1]
  const ticks: number[] = []
  for (let e = lo; e <= hi; e++)
    for (const m of between) {
      const v = +(m * 10 ** e).toPrecision(12)
      if (v >= min * (1 - 1e-9) && v <= max * (1 + 1e-9)) ticks.push(v)
    }
  return ticks
}

/** A log domain widened to whole powers of ten. */
export function niceLogDomain(min: number, max: number): [number, number] {
  if (!(min > 0) || !(max > 0)) return [1, 10]
  const lo = 10 ** Math.floor(Math.log10(min) + 1e-9)
  const hi = 10 ** Math.ceil(Math.log10(max) - 1e-9)
  return [+lo.toPrecision(12), +(hi === lo ? hi * 10 : hi).toPrecision(12)]
}
