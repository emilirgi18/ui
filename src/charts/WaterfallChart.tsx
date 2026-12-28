import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Steps, type StepsProps } from './layers/Steps.js'

export interface WaterfallChartProps<R>
  extends Omit<ChartProps<R>, 'children' | 'orientation'>, StepsProps<R> {
  /** More layers for the plot: a ReferenceLine, a Band. */
  children?: ReactNode
}

/**
 * How a total is built: rises and falls float from the running total (the diverging pair), joined by
 * thin lines; `total` rows and `end` stand on zero in grey.
 */
export function WaterfallChart<R>({
  y,
  total,
  end,
  label,
  format,
  valueLabels,
  labels,
  children,
  ...frame
}: WaterfallChartProps<R>) {
  return (
    <Chart {...frame} format={format} labels={{ kind: 'Waterfall chart', ...labels }}>
      {children}
      <Steps y={y} total={total} end={end} label={label} format={format} valueLabels={valueLabels} />
    </Chart>
  )
}
