import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Bars, type BarsProps } from './layers/Bars.js'

export interface BarChartProps<R> extends Omit<ChartProps<R>, 'children'>, BarsProps<R> {
  /** More layers over the bars: a `ReferenceLine`, a `Line` on the same axis, a `Band`. */
  children?: ReactNode
}

/**
 * Bars over categories: one series or many, grouped, stacked, 100% or diverging, vertical or
 * horizontal (`orientation`). Horizontal bars suit long category names.
 */
export function BarChart<R>({
  y,
  seriesBy,
  aggregate,
  layout,
  valueLabels,
  labels,
  children,
  ...frame
}: BarChartProps<R>) {
  return (
    <Chart {...frame} labels={{ kind: 'Bar chart', ...labels }}>
      <Bars y={y} seriesBy={seriesBy} aggregate={aggregate} layout={layout} valueLabels={valueLabels} />
      {children}
    </Chart>
  )
}
