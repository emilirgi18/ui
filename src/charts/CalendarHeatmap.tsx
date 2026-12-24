import { Chart, type ChartProps } from './Chart.js'
import { defaultLabels } from './labels.js'
import { Days, type DaysProps } from './layers/Cells.js'

export interface CalendarHeatmapProps<R>
  extends Omit<ChartProps<R>, 'children' | 'orientation' | 'xScale'>, DaysProps<R> {}

/**
 * Days in week columns, the week starting as the locale starts it, months named, each day coloured by
 * its value in the chart's time zone. `from` and `to` set the range (default: the data's).
 */
export function CalendarHeatmap<R>({
  value,
  label,
  format,
  midpoint,
  from,
  to,
  labels,
  ...frame
}: CalendarHeatmapProps<R>) {
  return (
    <Chart
      {...frame}
      xScale="time"
      format={format}
      xLabel={frame.xLabel ?? labels?.week ?? defaultLabels.week}
      labels={{ kind: 'Calendar heatmap', ...labels }}
    >
      <Days value={value} label={label} format={format} midpoint={midpoint} from={from} to={to} />
    </Chart>
  )
}
