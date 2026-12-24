import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import type { Accessor } from './core/types.js'
import { Band } from './layers/Band.js'
import { Line, type LineProps } from './layers/Line.js'

export interface LineChartProps<R> extends Omit<ChartProps<R>, 'children'>, LineProps<R> {
  /** More layers: a `ReferenceLine`, a `Band` around the lines, bars on the same axis. */
  children?: ReactNode
  /** A shaded range around the (first) line at each x: its low and high fields. */
  band?: { low: Accessor<R>; high: Accessor<R>; label?: string }
}

/** The first series' key, so a band takes its colour. */
function firstKey(y: unknown): string | undefined {
  const first: unknown = Array.isArray(y) ? y[0] : y
  if (typeof first === 'string') return first
  if (typeof first !== 'object' || first === null) return undefined
  const spec = first as { key?: string; y?: unknown }
  return spec.key ?? (typeof spec.y === 'string' ? spec.y : undefined)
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
  band,
  labels,
  children,
  ...frame
}: LineChartProps<R>) {
  return (
    <Chart {...frame} labels={{ kind: 'Line chart', ...labels }}>
      {band && (
        <Band low={band.low} high={band.high} label={band.label} of={seriesBy ? undefined : firstKey(y)} />
      )}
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
