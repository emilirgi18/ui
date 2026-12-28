import type { ReactNode } from 'react'
import { focusRing } from '../../lib/compose.js'
import { fill as fillText } from '../../lib/fill.js'
import { cx } from '../colors.js'
import { pct } from '../core/paths.js'
import type { Point, Series, XValue } from '../core/types.js'
import type { ChartLabels } from '../labels.js'
import { FONT, type Tick } from './layout.js'

export type Swatch = 'block' | 'line' | 'dot'

const SWATCH: Record<Swatch, string> = {
  block: 'size-3 rounded-[3px]',
  line: 'h-0.5 w-4 rounded-full',
  dot: 'size-2.5 rounded-full',
}

/** The legend: one swatch shaped like the mark and the series' name, above the plot. */
export function Legend({
  items,
  sizes,
}: {
  items: { key: string; label: string; bg: string; swatch: Swatch; text?: string }[]
  /** A size key: its measure's name, and circles of these radii with the values they stand for. */
  sizes?: { label: string; steps: { r: number; text: string }[] }
}) {
  const big = Math.max(0, ...(sizes?.steps ?? []).map((s) => s.r))
  return (
    <ul className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-muted">
      {items.map((item) => (
        <li key={item.key} className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cx('inline-block shrink-0 forced-color-adjust-none', SWATCH[item.swatch], item.bg)}
          />
          {item.label}
          {item.text !== undefined && (
            <span className="text-ink tabular-nums" suppressHydrationWarning>
              {item.text}
            </span>
          )}
        </li>
      ))}
      {sizes && <li>{sizes.label}</li>}
      {sizes?.steps.map((s) => (
        <li key={s.r} className="inline-flex items-center gap-2">
          <svg width={big * 2 + 2} height={big * 2 + 2} aria-hidden="true" className="shrink-0">
            <circle
              cx={big + 1}
              cy={big + 1}
              r={s.r}
              strokeWidth="1.5"
              className="fill-none stroke-muted forced-color-adjust-none"
            />
          </svg>
          <span className="tabular-nums" suppressHydrationWarning>
            {s.text}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The value axis' words in their own SVG beside the plot (vertical charts). */
export function ValueGutter({ ticks, width, height }: { ticks: Tick[]; width: number; height: number }) {
  return (
    <svg width={width} height={height} aria-hidden="true" className="block shrink-0 overflow-visible">
      {ticks.map((t) => (
        <text
          key={t.pos}
          x={width - 8}
          y={t.pos}
          dy="0.32em"
          textAnchor="end"
          fontSize={FONT}
          className="fill-muted"
          suppressHydrationWarning
        >
          {t.text}
        </text>
      ))}
    </svg>
  )
}

/** The category words beside the plot (horizontal charts). */
export function CategoryGutter({ ticks, width, height }: { ticks: Tick[]; width: number; height: number }) {
  return (
    <svg width={width} height={height} aria-hidden="true" className="block shrink-0 overflow-visible">
      {ticks.map((t, i) => (
        <text
          key={i}
          x={width - 8}
          y={t.pos}
          dy="0.32em"
          textAnchor="end"
          fontSize={FONT}
          className="fill-ink"
          suppressHydrationWarning
        >
          {t.text}
        </text>
      ))}
    </svg>
  )
}

/** Grid lines across the plot, and the words along the bottom. */
export function PlotAxes({
  horizontal,
  valTicks,
  catTicks,
  zero,
  top,
  bottom,
  height,
}: {
  horizontal: boolean
  valTicks: Tick[]
  catTicks: Tick[]
  zero: number | null
  top: number
  bottom: number
  height: number
}) {
  const below = height - 9
  return (
    <g aria-hidden="true">
      {horizontal
        ? valTicks.map((t) => (
            <line
              key={t.pos}
              x1={pct(t.pos)}
              x2={pct(t.pos)}
              y1={top}
              y2={bottom}
              className="stroke-line"
              vectorEffect="non-scaling-stroke"
            />
          ))
        : valTicks.map((t) => (
            <line key={t.pos} x1="0" x2="100%" y1={t.pos} y2={t.pos} className="stroke-line" />
          ))}
      {zero !== null &&
        (horizontal ? (
          <line x1={pct(zero)} x2={pct(zero)} y1={top} y2={bottom} className="stroke-line-strong" />
        ) : (
          <line x1="0" x2="100%" y1={zero} y2={zero} className="stroke-line-strong" />
        ))}
      {(horizontal ? valTicks : catTicks).map((t, i) =>
        t.text === '' ? null : (
          <text
            key={i}
            x={pct(t.pos)}
            y={below}
            textAnchor={t.anchor ?? 'middle'}
            fontSize={FONT}
            className={cx('fill-muted', t.narrow && '@max-md:hidden')}
            suppressHydrationWarning
          >
            {t.text}
          </text>
        ),
      )}
    </g>
  )
}

export const ROW_LIMIT = 1000

/**
 * The chart's data as a table, under the plot in a `<details>`: server HTML, so it opens before the
 * script. Past 1,000 rows it shows the first 1,000 and says how many there are.
 */
export function TableView({
  title,
  xName,
  xs,
  series,
  xText,
  valueText,
  pointAt,
  labels,
  after,
}: {
  title: string
  xName: string
  xs: XValue[]
  series: Series[]
  xText: (x: XValue) => string
  valueText: (s: Series, p: Point | undefined) => string
  pointAt: (key: string, x: XValue) => Point | undefined
  labels: ChartLabels
  after?: ReactNode
}) {
  const shown = xs.slice(0, ROW_LIMIT)
  return (
    <details className="group/table mt-3">
      <summary
        className={cx(
          'w-fit cursor-pointer rounded-sm text-small text-muted underline-offset-4 hover:text-ink hover:underline pointer-coarse:py-3',
          focusRing,
        )}
      >
        {labels.table}
      </summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full border-collapse text-small">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-b border-line-strong text-left">
              <th scope="col" className="py-2 pr-4 font-medium text-muted">
                {xName}
              </th>
              {series.map((s) => (
                <th key={s.key} scope="col" className="py-2 pr-4 text-right font-medium text-muted">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((x) => (
              <tr key={String(x)} className="border-b border-line">
                <th
                  scope="row"
                  className="py-1.5 pr-4 text-left font-normal text-ink"
                  suppressHydrationWarning
                >
                  {xText(x)}
                </th>
                {series.map((s) => {
                  const p = pointAt(s.key, x)
                  const none = !p || p.value === null
                  return (
                    <td
                      key={s.key}
                      className="py-1.5 pr-4 text-right tabular-nums text-ink"
                      suppressHydrationWarning
                    >
                      {none ? (
                        <>
                          <span aria-hidden="true">–</span>
                          <span className="sr-only">{labels.noValue}</span>
                        </>
                      ) : (
                        valueText(s, p)
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(xs.length > ROW_LIMIT || after) && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-small text-muted">
          {xs.length > ROW_LIMIT && <p>{fillText(labels.showing, { shown: ROW_LIMIT, total: xs.length })}</p>}
          {after}
        </div>
      )}
    </details>
  )
}

/** A table of one row a mark (scatter, strip): its cells as text, and as raw values for CSV. */
export interface ItemRows {
  header: string[]
  /** Which columns hold numbers (aligned right). */
  numeric: boolean[]
  rows: { key: string; text: string[]; raw: (string | number | null)[] }[]
}

export function ItemTable({
  title,
  table,
  labels,
  after,
}: {
  title: string
  table: ItemRows
  labels: ChartLabels
  after?: ReactNode
}) {
  const shown = table.rows.slice(0, ROW_LIMIT)
  return (
    <details className="group/table mt-3">
      <summary
        className={cx(
          'w-fit cursor-pointer rounded-sm text-small text-muted underline-offset-4 hover:text-ink hover:underline pointer-coarse:py-3',
          focusRing,
        )}
      >
        {labels.table}
      </summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full border-collapse text-small">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-b border-line-strong text-left">
              {table.header.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cx('py-2 pr-4 font-medium text-muted', table.numeric[i] && 'text-right')}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.key} className="border-b border-line">
                {row.text.map((t, i) =>
                  i === 0 ? (
                    <th
                      key={i}
                      scope="row"
                      className={cx(
                        'py-1.5 pr-4 text-left font-normal text-ink',
                        table.numeric[i] && 'tabular-nums',
                      )}
                      suppressHydrationWarning
                    >
                      {t}
                    </th>
                  ) : (
                    <td
                      key={i}
                      className={cx('py-1.5 pr-4 text-ink', table.numeric[i] && 'text-right tabular-nums')}
                      suppressHydrationWarning
                    >
                      {t}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(table.rows.length > ROW_LIMIT || after) && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-small text-muted">
          {table.rows.length > ROW_LIMIT && (
            <p>{fillText(labels.showing, { shown: ROW_LIMIT, total: table.rows.length })}</p>
          )}
          {after}
        </div>
      )}
    </details>
  )
}
