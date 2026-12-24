import { Chart, type ChartProps } from './Chart.js'
import { Stages, type StagesProps } from './layers/Stages.js'

export interface FunnelChartProps<R>
  extends Omit<ChartProps<R>, 'children' | 'orientation'>, StagesProps<R> {}

/** Stages in order as bars from the widest, in one hue stepping lighter, each with its count and its share of the stage before. */
export function FunnelChart<R>({ y, label, format, labels, ...frame }: FunnelChartProps<R>) {
  return (
    <Chart {...frame} orientation="horizontal" format={format} labels={{ kind: 'Funnel chart', ...labels }}>
      <Stages y={y} label={label} format={format} />
    </Chart>
  )
}
