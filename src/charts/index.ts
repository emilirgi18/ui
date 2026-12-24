// @emilirgi/ui/charts (ADR-023): our own SVG on a core frame with layers, and ready-made charts.
export { Chart, type ChartProps } from './Chart.js'
export { Bars, type BarsProps, type BarLayout } from './layers/Bars.js'
export { Line, type LineProps } from './layers/Line.js'
export { BarChart, type BarChartProps } from './BarChart.js'
export { LineChart, type LineChartProps } from './LineChart.js'
export { Sparkline, type SparklineProps } from './Sparkline.js'
export { defaultLabels as chartLabels, type ChartLabels } from './labels.js'
export type { Orientation } from './frame/types.js'
export type { IndexOptions } from './core/rebase.js'
export type { Curve } from './core/paths.js'
export type {
  Accessor,
  Aggregate,
  NumberFormat,
  SeriesSpec,
  XFormat,
  XScaleKind,
  XValue,
  YInput,
  YScaleKind,
} from './core/types.js'
