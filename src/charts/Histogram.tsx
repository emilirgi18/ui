import { Chart, type ChartProps } from './Chart.js'
import { defaultLabels } from './labels.js'
import { Bins, type BinsProps } from './layers/Bins.js'

export interface HistogramProps<R>
  extends Omit<ChartProps<R>, 'children' | 'orientation' | 'x' | 'xScale'>, BinsProps<R> {
  /** The measure's name: the axis' and table's heading ("Age"). */
  valueLabel?: string
}

/**
 * How one measure spreads: its values counted into bins of a nice width (or `bins` / `binWidth`),
 * as counts or `share`s, with up to three groups overlaid.
 */
export function Histogram<R>({
  value,
  seriesBy,
  bins,
  binWidth,
  share,
  valueFormat,
  valueLabel,
  labels,
  ...frame
}: HistogramProps<R>) {
  return (
    <Chart
      {...frame}
      xScale="linear"
      yLabel={
        frame.yLabel ??
        (share ? (labels?.share ?? defaultLabels.share) : (labels?.count ?? defaultLabels.count))
      }
      xFormat={frame.xFormat ?? (typeof valueFormat === 'object' ? valueFormat : undefined)}
      xLabel={frame.xLabel ?? valueLabel ?? (typeof value === 'string' ? value : undefined)}
      labels={{ kind: 'Histogram', ...labels }}
    >
      <Bins
        value={value}
        seriesBy={seriesBy}
        bins={bins}
        binWidth={binWidth}
        share={share}
        valueFormat={valueFormat}
      />
    </Chart>
  )
}
