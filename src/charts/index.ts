// @emilirgi/ui/charts (ADR-023): our own SVG on a core frame with layers, and ready-made charts.
export { Chart, type ChartProps } from './Chart.js'
export { Bars, type BarsProps, type BarLayout } from './layers/Bars.js'
export { Line, type LineProps } from './layers/Line.js'
export { Area, type AreaProps, type AreaStack } from './layers/Area.js'
export { Band, type BandProps } from './layers/Band.js'
export { ReferenceLine, type ReferenceLineProps } from './layers/ReferenceLine.js'
export { Bullet, type BulletProps } from './layers/Bullet.js'
export { Dumbbell, type DumbbellProps } from './layers/Dumbbell.js'
export { Arcs, type ArcsProps } from './layers/Arcs.js'
export { Points, type PointsProps } from './layers/Points.js'
export { Bins, type BinsProps } from './layers/Bins.js'
export { Boxes, type BoxesProps } from './layers/Boxes.js'
export { Strip, type StripProps } from './layers/Strip.js'
export { Cells, Days, type CellsProps, type DaysProps } from './layers/Cells.js'
export { Steps, type StepsProps } from './layers/Steps.js'
export { Stages, type StagesProps } from './layers/Stages.js'
export { BarChart, type BarChartProps } from './BarChart.js'
export { LineChart, type LineChartProps } from './LineChart.js'
export { AreaChart, type AreaChartProps } from './AreaChart.js'
export { BulletChart, type BulletChartProps } from './BulletChart.js'
export { DumbbellChart, type DumbbellChartProps } from './DumbbellChart.js'
export { PieChart, type PieChartProps } from './PieChart.js'
export { DonutChart, type DonutChartProps } from './DonutChart.js'
export { ScatterChart, type ScatterChartProps } from './ScatterChart.js'
export { Histogram, type HistogramProps } from './Histogram.js'
export { BoxPlot, type BoxPlotProps } from './BoxPlot.js'
export { StripPlot, type StripPlotProps } from './StripPlot.js'
export { Heatmap, type HeatmapProps } from './Heatmap.js'
export { CalendarHeatmap, type CalendarHeatmapProps } from './CalendarHeatmap.js'
export { WaterfallChart, type WaterfallChartProps } from './WaterfallChart.js'
export { FunnelChart, type FunnelChartProps } from './FunnelChart.js'
export { SmallMultiples, type SmallMultiplesProps, type SmallMultiplePanel } from './SmallMultiples.js'
export { useRollingData, type UseRollingDataOptions } from './useRollingData.js'
export { SegmentedBar, type SegmentedBarProps, type SegmentedBarLabels } from './SegmentedBar.js'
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
