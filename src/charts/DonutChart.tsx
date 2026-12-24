import { Chart, type ChartProps } from './Chart.js'
import { Arcs, type ArcsProps } from './layers/Arcs.js'

export interface DonutChartProps<R>
  extends Omit<ChartProps<R>, 'children' | 'orientation'>, Omit<ArcsProps<R>, 'inner'> {}

/** A pie with a hole: the parts' sum can sit in the middle (`total`). */
export function DonutChart<R>({
  y,
  label,
  format,
  maxParts,
  total,
  totalLabel,
  labels,
  ...frame
}: DonutChartProps<R>) {
  return (
    <Chart {...frame} format={format} labels={{ kind: 'Donut chart', ...labels }}>
      <Arcs
        y={y}
        label={label}
        format={format}
        maxParts={maxParts}
        inner={0.6}
        total={total}
        totalLabel={totalLabel}
      />
    </Chart>
  )
}
