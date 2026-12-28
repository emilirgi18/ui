import { fill as fillText } from '../lib/fill.js'
import { cx, fill, stroke } from './colors.js'
import { numberFormatter } from './core/format.js'
import { areaPath, linePath, num, pct, runs } from './core/paths.js'
import { read, toY } from './core/rows.js'
import type { Accessor, NumberFormat } from './core/types.js'

export interface SparklineProps<R> {
  /** Numbers (null for a gap), or rows with `y` naming the value field. */
  data: readonly R[]
  /** The field (or a function of the row) that holds the value, when `data` holds rows. */
  y?: Accessor<R>
  /** What it shows ("Orders, last 12 weeks"): the start of its accessible name. */
  label: string
  /** How the values are written in its accessible name: `Intl.NumberFormat` options or a function. */
  format?: NumberFormat
  /** Sets how numbers are written. Default 'en-GB'. */
  locale?: string
  /** Height in px; the width is the box's. Default 32. */
  height?: number
  /** A colour slot, 1–8. Default 1. */
  color?: number
  /** A wash under the line. */
  area?: boolean
  /**
    Its accessible name, for another language. Default '{label}: from {first} to {last}; lowest {min},
    highest {max}'.
  */
  labels?: { summary?: string }
  /** Classes for the svg, merged with its own. */
  className?: string
}

const W = 1000

/**
 * A small line with its last value marked, no axes: a trend in a stat card or a table cell. Its
 * accessible name gives the first, last, lowest and highest values. Works in a Server Component.
 */
export function Sparkline<R>({
  data,
  y,
  label,
  format,
  locale = 'en-GB',
  height = 32,
  color = 1,
  area,
  labels,
  className,
}: SparklineProps<R>) {
  const values = data.map((row, i) => toY(y === undefined ? row : read(row, y, i)))
  const real = values.filter((v): v is number => v !== null)
  const f = numberFormatter(locale, format)
  const name =
    real.length === 0
      ? label
      : fillText(labels?.summary ?? '{label}: from {first} to {last}; lowest {min}, highest {max}', {
          label,
          first: f(real[0] as number),
          last: f(real[real.length - 1] as number),
          min: f(Math.min(...real)),
          max: f(Math.max(...real)),
        })
  const lo = Math.min(...real)
  const hi = Math.max(...real)
  const pad = 4
  const yOf = (v: number) => (hi === lo ? height / 2 : pad + (1 - (v - lo) / (hi - lo)) * (height - pad * 2))
  const fxOf = (i: number) => (values.length <= 1 ? 0.5 : i / (values.length - 1))
  const pts = values.map((v, i) => ({ v, i }))
  const lines = runs(pts, (p) => p.v === null).map((run) =>
    run.map((p) => [fxOf(p.i) * W, yOf(p.v as number)] as const),
  )
  const lastIndex = values.reduce<number>((acc, v, i) => (v === null ? acc : i), -1)
  return (
    <svg
      data-slot="sparkline"
      role="img"
      aria-label={name}
      width="100%"
      height={height}
      className={cx('block overflow-visible', className)}
    >
      <svg
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        width="100%"
        height={height}
        overflow="visible"
      >
        {area &&
          lines.map((run, i) => (
            <path
              key={`a${i}`}
              d={areaPath(
                run,
                run.map(([x]) => [x, height] as const),
              )}
              fillOpacity="0.12"
              className={fill(color)}
            />
          ))}
        {lines.map((run, i) => (
          <path
            key={i}
            d={linePath(run)}
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className={stroke(color)}
          />
        ))}
      </svg>
      {lastIndex >= 0 && (
        <circle
          cx={pct(fxOf(lastIndex))}
          cy={num(yOf(values[lastIndex] as number))}
          r="3"
          strokeWidth="1.5"
          className={cx(fill(color), 'stroke-surface')}
        />
      )}
    </svg>
  )
}
