import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Line, type LineProps } from './layers/Line.js'

export interface LineChartProps<R> extends Omit<ChartProps<R>, 'children'>, LineProps<R> {
  /** More layers: a `ReferenceLine`, a `Band` around the lines, bars on the same axis. */
  children?: ReactNode
}

/** Lines over x (time, numbers or categories): straight, smooth or step, named at their ends when they sit apart. */
export function LineChart<R>({
  y,
  seriesBy,
  aggregate,
  curve,
  markers,
  gaps,
  ends,
  labels,
  children,
  ...frame
}: LineChartProps<R>) {
  return (
    <Chart {...frame} labels={{ kind: 'Line chart', ...labels }}>
      {children}
      <Line
        y={y}
        seriesBy={seriesBy}
        aggregate={aggregate}
        curve={curve}
        markers={markers}
        gaps={gaps}
        ends={ends}
      />
    </Chart>
  )
}
