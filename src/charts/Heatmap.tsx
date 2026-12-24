import { Chart, type ChartProps } from './Chart.js'
import { Cells, type CellsProps } from './layers/Cells.js'

export interface HeatmapProps<R> extends Omit<ChartProps<R>, 'children' | 'orientation'>, CellsProps<R> {}

/**
 * Rows by columns of cells coloured by value: the sequential ramp, or the diverging pair around
 * `midpoint`, with a scale legend. Arrow keys move across and down.
 */
export function Heatmap<R>({ y, value, label, format, midpoint, rows, labels, ...frame }: HeatmapProps<R>) {
  return (
    <Chart {...frame} format={format} labels={{ kind: 'Heatmap', ...labels }}>
      <Cells y={y} value={value} label={label} format={format} midpoint={midpoint} rows={rows} />
    </Chart>
  )
}
