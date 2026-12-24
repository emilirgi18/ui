import { Chart, type ChartProps } from './Chart.js'
import { Arcs, type ArcsProps } from './layers/Arcs.js'

export interface PieChartProps<R>
  extends
    Omit<ChartProps<R>, 'children' | 'orientation'>,
    Omit<ArcsProps<R>, 'inner' | 'total' | 'totalLabel'> {}

/**
 * Parts of one whole: up to six slices and "Other", largest first from 12 o'clock, each labelled with
 * its share. For comparing parts, ranked bars read better; for a share at a glance, a segmented bar.
 */
export function PieChart<R>({ y, label, format, maxParts, labels, ...frame }: PieChartProps<R>) {
  return (
    <Chart {...frame} format={format} labels={{ kind: 'Pie chart', ...labels }}>
      <Arcs y={y} label={label} format={format} maxParts={maxParts} />
    </Chart>
  )
}
