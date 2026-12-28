import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Strip, type StripProps } from './layers/Strip.js'

export interface StripPlotProps<R> extends Omit<ChartProps<R>, 'children' | 'orientation'>, StripProps<R> {
  /** More layers for the plot: a ReferenceLine, a Band. */
  children?: ReactNode
}

/** Every value as a dot in its category's column, spread sideways without randomness. */
export function StripPlot<R>({
  y,
  label,
  format,
  seriesBy,
  name,
  nameLabel,
  labels,
  children,
  ...frame
}: StripPlotProps<R>) {
  return (
    <Chart
      {...frame}
      yLabel={frame.yLabel ?? label}
      format={format}
      labels={{ kind: 'Strip plot', ...labels }}
    >
      {children}
      <Strip y={y} label={label} format={format} seriesBy={seriesBy} name={name} nameLabel={nameLabel} />
    </Chart>
  )
}
