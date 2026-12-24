import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Area, type AreaProps } from './layers/Area.js'

export interface AreaChartProps<R> extends Omit<ChartProps<R>, 'children'>, AreaProps<R> {
  /** More layers: a `ReferenceLine`, a `Band`, a `Line` on the same axis. */
  children?: ReactNode
}

/** Areas over x: one wash under a line, several see-through, stacked, or each x to 100%. */
export function AreaChart<R>({
  y,
  seriesBy,
  aggregate,
  stack,
  curve,
  gaps,
  ends,
  labels,
  children,
  ...frame
}: AreaChartProps<R>) {
  return (
    <Chart {...frame} labels={{ kind: 'Area chart', ...labels }}>
      {children}
      <Area
        y={y}
        seriesBy={seriesBy}
        aggregate={aggregate}
        stack={stack}
        curve={curve}
        gaps={gaps}
        ends={ends}
      />
    </Chart>
  )
}
