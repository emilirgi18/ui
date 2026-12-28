import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Boxes, type BoxesProps } from './layers/Boxes.js'

export interface BoxPlotProps<R> extends Omit<ChartProps<R>, 'children' | 'orientation'>, BoxesProps<R> {
  /** More layers for the plot: a ReferenceLine, a Band. */
  children?: ReactNode
}

/**
 * How values spread in each category: quartiles as a box, the median as a line, whiskers to the last
 * value within 1.5 × IQR and outliers as rings. `points` adds every value as a dot.
 */
export function BoxPlot<R>({ y, label, format, points, labels, children, ...frame }: BoxPlotProps<R>) {
  return (
    <Chart {...frame} format={format} labels={{ kind: 'Box plot', ...labels }}>
      {children}
      <Boxes y={y} label={label} format={format} points={points} />
    </Chart>
  )
}
