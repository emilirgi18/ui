/** Every string a chart shows or announces; pass `labels` to translate or reword any of them. */
export interface ChartLabels {
  /** The kind of chart, first in its summary ("Bar chart"). */
  kind: string
  /** The plot's accessible name. */
  summary: string
  /** How the keys work, read after the summary. */
  keys: string
  /** The role description of the plot. */
  chart: string
  table: string
  download: string
  showing: string
  noValue: string
  empty: string
  other: string
  pause: string
  resume: string
  total: string
  indexAxis: string
  indexAt: string
  notIndexed: string
  /** The table's first column when x has no name of its own. */
  x: string
  /** A single series' name when it has none. */
  value: string
  /** A band's name when it has none, and its two table columns. */
  range: string
  low: string
  high: string
  /** A reference line's name when it has none. */
  reference: string
  /** What screen readers hear about a reference line, a target band and a period. */
  noteLine: string
  noteBand: string
  /** A bullet chart's target and its three grey ranges. */
  target: string
  poor: string
  fair: string
  good: string
  /** A dumbbell chart's two ends. */
  before: string
  after: string
  /** Item tables: the names column and the series column. */
  name: string
  series: string
  /** A bubble's size, and a trend line's note. */
  size: string
  trend: string
  /** Pie and donut: the summary and a slice's share. */
  parts: string
  /** Histograms and box plots. */
  count: string
  share: string
  median: string
  q1: string
  q3: string
  lowest: string
  highest: string
  outliers: string
  /** Calendars: the weeks column, and the summary. */
  week: string
  calendar: string
  /** Waterfalls and funnels. */
  rise: string
  fall: string
  running: string
  ofPrevious: string
  /** A range whose ends may be negative ("-2 °C to -1 °C"). */
  between: string
  /** A heatmap cell's readout heading: its row and its column ("2024, Feb"). */
  cell: string
  /** A live chart's name while it runs: its summary would change every frame. */
  live: string
}

/**
 * The charts' English words, exported as `chartLabels`. A chart's `labels` takes any of them: pass
 * only the words you change, or every key for another language.
 */
export const defaultLabels: ChartLabels = {
  kind: 'Chart',
  summary: '{kind}, {count} series: {names}. {from} to {to}; values {min} to {max}.',
  keys: 'Arrow keys move between values; Home and End go to the ends; Escape hides the readout.',
  chart: 'chart',
  table: 'Show the data as a table',
  download: 'Download CSV',
  showing: 'Showing {shown} of {total} rows',
  noValue: 'No value',
  empty: 'No data to show',
  other: 'Other',
  pause: 'Pause',
  resume: 'Resume',
  total: 'Total',
  indexAxis: 'Index (first value = {base})',
  indexAt: 'Index ({at} = {base})',
  notIndexed: "{series} can't be indexed: it starts at zero or below",
  x: 'x',
  value: 'Value',
  range: 'Range',
  low: '{name}, low',
  high: '{name}, high',
  reference: 'Reference',
  noteLine: '{name}: {value}',
  noteBand: '{name}: {from} to {to}',
  target: 'Target',
  poor: 'Poor',
  fair: 'Fair',
  good: 'Good',
  before: 'Before',
  after: 'After',
  name: 'Name',
  series: 'Series',
  size: 'Size',
  trend: '{name} trend: from {from} to {to}',
  parts: '{kind}: {parts}',
  count: 'Count',
  share: 'Share',
  median: 'Median',
  q1: 'Lower quartile',
  q3: 'Upper quartile',
  lowest: 'Lowest (within 1.5 × IQR)',
  highest: 'Highest (within 1.5 × IQR)',
  outliers: 'Outliers',
  week: 'Week starting',
  calendar: '{kind}, {from} to {to}; values {min} to {max}.',
  rise: 'Rise',
  fall: 'Fall',
  running: 'Running total',
  ofPrevious: 'Of the stage before',
  between: '{from} to {to}',
  cell: '{row}, {column}',
  live: '{kind}, updating as values arrive. Pause holds it still to read; the table lists the current values.',
}
