import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Dumbbell, type DumbbellProps } from './layers/Dumbbell.js'

export interface DumbbellChartProps<R> extends Omit<ChartProps<R>, 'children'>, DumbbellProps<R> {
  /** More layers for the plot: a ReferenceLine, a Band. */
  children?: ReactNode
}

/** Change per row: two dots joined by a line, before and after. Horizontal unless `orientation` says otherwise. */
export function DumbbellChart<R>({
  from,
  to,
  fromLabel,
  toLabel,
  orientation = 'horizontal',
  labels,
  children,
  ...frame
}: DumbbellChartProps<R>) {
  return (
    <Chart {...frame} orientation={orientation} labels={{ kind: 'Dumbbell chart', ...labels }}>
      {children}
      <Dumbbell from={from} to={to} fromLabel={fromLabel} toLabel={toLabel} />
    </Chart>
  )
}
