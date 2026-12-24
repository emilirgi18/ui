import { read, toX } from './rows.js'
import type { Accessor } from './types.js'

export interface RollingOptions<R> {
  /** The most rows kept, newest last (default 500). */
  keep?: number
  /** Or a span of time in ms: rows older than the newest by more than this leave (needs `x`). */
  span?: number
  /** Each row's time, for `span`. */
  x?: Accessor<R>
}

/** The rows a rolling window keeps: the last `keep`, and none older than `span` before the newest. */
export function trimRows<R>(rows: R[], { keep = 500, span, x }: RollingOptions<R>): R[] {
  let start = Math.max(0, rows.length - Math.max(0, keep))
  if (span !== undefined && x !== undefined && rows.length > 0) {
    const time = (i: number) => {
      const t = toX(read(rows[i] as R, x, i), 'time', 'UTC')
      return typeof t === 'number' ? t : null
    }
    const newest = time(rows.length - 1)
    if (newest !== null) while (start < rows.length - 1 && (time(start) ?? newest) < newest - span) start += 1
  }
  return start === 0 ? rows : rows.slice(start)
}
