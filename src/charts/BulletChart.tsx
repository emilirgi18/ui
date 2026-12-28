import type { ReactNode } from 'react'
import { Chart, type ChartProps } from './Chart.js'
import { Bullet, type BulletProps } from './layers/Bullet.js'

export interface BulletChartProps<R> extends Omit<ChartProps<R>, 'children' | 'orientation'>, BulletProps<R> {
  /** More layers for the plot: a ReferenceLine, a Band. */
  children?: ReactNode
}

/** Measures against targets, one row each: a thin bar over grey ranges (poor, fair, good) and a target tick. */
export function BulletChart<R>({
  value,
  target,
  ranges,
  valueLabel,
  rangeLabels,
  labels,
  children,
  ...frame
}: BulletChartProps<R>) {
  return (
    <Chart {...frame} orientation="horizontal" labels={{ kind: 'Bullet chart', ...labels }}>
      <Bullet
        value={value}
        target={target}
        ranges={ranges}
        valueLabel={valueLabel}
        rangeLabels={rangeLabels}
      />
      {children}
    </Chart>
  )
}
