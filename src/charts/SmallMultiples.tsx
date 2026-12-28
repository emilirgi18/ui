import type { ReactNode } from 'react'
import { BG, cx } from './colors.js'
import { assignSlots, read, toY } from './core/rows.js'
import { niceDomain } from './core/ticks.js'
import type { Accessor, Series } from './core/types.js'
import { Legend, type Swatch } from './frame/parts.js'

/** What each panel is given: spread it into the chart the panel draws. */
export interface SmallMultiplePanel<R> {
  /** The group's name: the panel's title. */
  title: string
  /** The group's rows. */
  data: R[]
  /** One y range for every panel, or undefined with `independent`. */
  yDomain: [number, number] | undefined
  /** The same colour for a series in every panel. */
  colors: Record<string, number>
  /** The legend is shown once, above the panels, and lines are not named at their ends. */
  legend: false
  endLabels: false
  height: number
  locale: string | undefined
}

export interface SmallMultiplesProps<R> {
  /** The figure's title, above the panels. */
  title: string
  /** A line under the title: the source, a caveat, the unit. */
  description?: string
  /** Every row, for all the panels; `by` splits them. */
  data: readonly R[]
  /** One panel a value of this field, in order of first appearance (or `order`). */
  by: Accessor<R>
  /** The panels' order, by their values of `by`; the order of first appearance without it. */
  order?: string[]
  /** The fields (or an accessor) whose values set the shared y range. */
  y?: Accessor<R> | readonly string[]
  /** Each panel on its own y range: only when their sizes differ too much to share one. */
  independent?: boolean
  /** The shared range starts at zero (bars and areas need it). */
  zero?: boolean
  /** The series each panel draws, named and coloured once above the panels. */
  series?: { key: string; label?: string; color?: number }[]
  /** The legend swatch: a line for lines, a block for bars and areas. */
  swatch?: Swatch
  /** A panel's narrowest width before the grid wraps. */
  size?: 'small' | 'medium'
  /** Each panel's height in px. */
  height?: number
  /** Sets how the panels' numbers and dates are written. Default 'en-GB'. */
  locale?: string
  /** Classes for the figure, merged with its own. */
  className?: string
  /** Draws one panel: spread `panel` into a chart. */
  children: (panel: SmallMultiplePanel<R>) => ReactNode
}

const GRID = {
  small: 'grid-cols-[repeat(auto-fill,minmax(min(100%,12rem),1fr))]',
  medium: 'grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))]',
}

/**
 * One small chart a group, in a grid that wraps with the width, all on one y scale (or
 * `independent`), the legend once above. For more than eight series, crowded scatters, and two
 * measures that would otherwise want two axes.
 */
export function SmallMultiples<R>({
  title,
  description,
  data,
  by,
  order,
  y,
  independent = false,
  zero = false,
  series = [],
  swatch = 'line',
  size = 'medium',
  height = 180,
  locale,
  className,
  children,
}: SmallMultiplesProps<R>) {
  const groups = new Map<string, R[]>()
  data.forEach((row, i) => {
    const g = read(row, by, i)
    if (g == null) return
    const key = String(g)
    const list = groups.get(key)
    if (list) list.push(row)
    else groups.set(key, [row])
  })
  const names = [
    ...(order ?? []).filter((n) => groups.has(n)),
    ...[...groups.keys()].filter((n) => !order?.includes(n)),
  ]

  // one range over every panel's values
  const fields: Accessor<R>[] = y === undefined ? [] : Array.isArray(y) ? (y as string[]) : [y as Accessor<R>]
  const values: number[] = []
  data.forEach((row, i) => {
    for (const f of fields) {
      const v = toY(read(row, f, i))
      if (v !== null) values.push(v)
    }
  })
  let yDomain: [number, number] | undefined
  if (!independent && values.length) {
    const lo = Math.min(...values, ...(zero ? [0] : []))
    const hi = Math.max(...values, ...(zero ? [0] : []))
    yDomain = niceDomain(lo, hi, 5)
  }

  const slots = assignSlots(
    series.map((s): Series => ({
      key: s.key,
      label: s.label ?? s.key,
      slot: 1,
      wanted: s.color,
      points: [],
    })),
  )
  const colors = Object.fromEntries(slots.map((s) => [s.key, s.slot]))
  const legend = slots.map((s) => ({ key: s.key, label: s.label, bg: BG[s.slot] as string, swatch }))

  return (
    <figure data-slot="small-multiples" className={cx('min-w-0', className)} data-small-multiples="">
      <figcaption className="mb-3">
        <span className="block text-body font-semibold text-ink">{title}</span>
        {description && <span className="block text-small text-muted">{description}</span>}
      </figcaption>
      {legend.length > 0 && <Legend items={legend} />}
      <div className={cx('grid gap-x-6 gap-y-8', GRID[size])}>
        {names.map((name) => (
          <div key={name} className="min-w-0">
            {children({
              title: name,
              data: groups.get(name) ?? [],
              yDomain,
              colors,
              legend: false,
              endLabels: false,
              height,
              locale,
            })}
          </div>
        ))}
      </div>
    </figure>
  )
}
