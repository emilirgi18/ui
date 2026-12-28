import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Points, type PointsProps } from './layers/Points.js'

export interface ScatterChartProps<R>
  extends Omit<ChartProps<R>, 'children' | 'orientation'>, PointsProps<R> {
  /** More layers for the plot: a ReferenceLine, a Band. */
  children?: ReactNode
}

/**
 * Two measures per row, one across and one up. `size` makes bubbles (area follows the value, with a
 * size key), `seriesBy` colours up to three groups and `trend` draws a least-squares line.
 */
export function ScatterChart<R>({
  y,
  label,
  format,
  seriesBy,
  size,
  sizeLabel,
  sizeFormat,
  trend,
  name,
  nameLabel,
  labels,
  children,
  ...frame
}: ScatterChartProps<R>) {
  return (
    <Chart
      {...frame}
      yLabel={frame.yLabel ?? label}
      format={format}
      labels={{ kind: size === undefined ? 'Scatter chart' : 'Bubble chart', ...labels }}
    >
      {children}
      <Points
        y={y}
        label={label}
        format={format}
        seriesBy={seriesBy}
        size={size}
        sizeLabel={sizeLabel}
        sizeFormat={sizeFormat}
        trend={trend}
        name={name}
        nameLabel={nameLabel}
      />
    </Chart>
  )
}
