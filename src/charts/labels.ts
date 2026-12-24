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
}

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
}
