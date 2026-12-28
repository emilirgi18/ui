import type { ChartLabels } from '../labels.js'
import type { IndexOptions } from '../core/rebase.js'
import type { BandScale, NumberScale, Scale } from '../core/scale.js'
import type { Accessor, NumberFormat, Series, XScaleKind, XValue } from '../core/types.js'

export type Orientation = 'vertical' | 'horizontal'

/** What a layer's `prepare` is given. */
export interface LayerInput {
  data: readonly unknown[]
  x: Accessor<unknown> | undefined
  xKind: XScaleKind
  timeZone: string
  locale: string
  index: IndexOptions | undefined
  maxSeries: number
  /** The chart's value format, for layers that size their own labels. */
  format: NumberFormat | undefined
  labels: ChartLabels
  orientation: Orientation
  /** The app's colour slots by key, and the highlighted key (for layers that colour parts themselves). */
  colors: Record<string, number> | undefined
  highlight: string | undefined
  /** How point layers draw: `auto` (a canvas past 5,000 marks in the browser), `svg` or `canvas`. */
  renderer: 'auto' | 'svg' | 'canvas'
}

/** A mark's outline for the cursor: a bar (centred on a fraction, or spanning fractions) or a point. */
export type Shape =
  | { kind: 'vbar'; fx: number; half: number; y0: number; y1: number }
  | { kind: 'hbar'; fx0: number; fx1: number; y0: number; y1: number }
  | { kind: 'point'; fx: number; y: number; r: number }
  | { kind: 'column'; fx: number }
  /** A pie slice: its path about the plot's centre (x 50%), and where the readout sits. */
  | { kind: 'arc'; d: string; cy: number; fx: number; y: number }

/** One mark a row (a scatter's point, a strip's dot): the keys and readout step through these. */
export interface Item {
  key: string
  x: XValue
  y: number
  value: number
  row: number
  /** The row's name ("Tartu"), the readout's heading when given. */
  label?: string
  /** More lines for the readout and table (a bubble's size). */
  more?: { label: string; text: string; value: number }[]
}

export interface LegendItem {
  key: string
  label: string
  bg: string
  swatch: 'block' | 'line' | 'dot'
  /** A number beside the name (a slice's share that has no room on the slice). */
  text?: string
}

/** A position the readout and keys can stop at. */
export interface Hit {
  xi: number
  key?: string
}

/** A layer once prepared: its series and what the frame needs to lay out the chart. */
export interface Prepared {
  kind: string
  /** Series drawn (slots assigned by the frame). */
  series: Series[]
  /** Series left out of the drawing but kept in the table (`index` could not apply). */
  dropped: Series[]
  /** The value range the layer needs, or null. */
  extent: [number, number] | null
  /** The value axis must include zero (bars, areas). */
  zero: boolean
  /** The category axis must be a band (bars, cells). */
  band: boolean
  /** The legend swatch's shape, or null to stay out of the legend. */
  swatch: 'block' | 'line' | 'dot' | null
  /** The layer's own geometry data (stacks, bins), for its marks. */
  extra?: unknown
  /** A mark's outline at an x position and series. */
  shape?: (frame: Frame, xi: number, key: string) => Shape | null
  /** The mark under the pointer, from a fraction across and pixels down. */
  hit?: (frame: Frame, fx: number, py: number) => Hit | null
  /** The layer draws stacked values. */
  stacked?: boolean
  /** Marks side by side in one category, when not one a series (a bullet's row is one). */
  perRow?: number
  /** The layer would like its series named at the right edge, in place of the legend (lines). */
  ends?: boolean
  /** The pointer reads every series at the nearest x (a crosshair), as on lines and areas. */
  crosshair?: boolean
  /** How the value axis is written for this layer: a format (shares as percent), and sizes without sign. */
  axis?: { format?: NumberFormat; abs?: boolean }
  /** Room the layer's labels need beyond the plot: above it, or to its right. */
  room?: { top?: number; right?: number }
  /** More columns for the table view (a band's low and high, a bullet's ranges): not drawn as series. */
  table?: Series[]
  /** One mark a row: keys, readout and table step through these in place of x values. */
  items?: Item[]
  /** For items: the readout's heading is the x alone ("Tartu") or with its name ("Age 34"). */
  itemHeading?: 'x' | 'named'
  /** For items with names: the table's first column. */
  itemName?: string
  /** The x domain must reach these ends (a histogram's last bin). */
  xExtent?: [number, number]
  /** How x values are written (a bin as "10–20"). */
  xText?: (x: XValue) => string
  /** A grid of cells: row names down the left (top to bottom), no value axis. */
  rows?: string[]
  /** Each row's height in px (default 28). */
  rowHeight?: number
  /** Column words in place of one a category (a calendar's months), each at its column's start. */
  colTicks?: { x: XValue; text: string }[]
  /** The category band's inner and outer padding (cells touch: 0). */
  bandPadding?: [number, number]
  /** The readout shows only the mark under the cursor, not every series at its x. */
  readoutOne?: boolean
  /**
    The readout's heading for one mark (a calendar day's date, a heatmap cell's row and column), in
    place of the x. `xText` writes the x as the axis does.
  */
  headingAt?: (x: XValue, key: string, xText: (x: XValue) => string) => string
  /** The readout row's name in place of the series' (a calendar's value, not its weekday). */
  readoutLabel?: string
  /** A pie or donut: no axes, a square plot. */
  polar?: boolean
  /** Legend entries in place of one a series (a pie's parts). */
  legend?: (frame: Frame) => LegendItem[]
  /** The plot's accessible name in place of the usual summary. */
  summary?: (words: { x: (v: XValue) => string; y: (v: number) => string }) => string
  /** The readout swatch's colour at an x, when the layer colours parts itself (a pie's slices). */
  paintAt?: (key: string, x: XValue) => string | undefined
  /** More readout lines at an x (a box's quartiles), formatted as the chart's values. */
  rowsAt?: (xi: number) => { label: string; value: number; text?: string }[]
  /** Circles for a size key (bubbles): radius in px and the value it stands for. */
  sizeKey?: { label: string; steps: { r: number; text: string }[] }
  /** Name the x axis under the plot (a number across: scatter, histogram). */
  xTitle?: boolean
  /** Words for screen readers about marks with no series ("Target: 150"), in the chart's own words. */
  notes?: (words: { x: (v: XValue) => string; y: (v: number) => string }) => string[]
}

export interface LayerDescriptor<P = never> {
  kind: string
  prepare(props: P, input: LayerInput): Prepared
}

/** Everything a layer needs to draw: scales, sizes and formats. */
export interface Frame {
  orientation: Orientation
  /** The SVG's height. */
  height: number
  /** The plot's box inside the SVG: top and bottom in px; its width in px as decided. */
  top: number
  bottom: number
  /** The plot's width in px the decisions are made for (measured once the script runs). */
  plotWidth: number
  /** True once the width has been measured in the browser. */
  measured: boolean
  /** Horizontal scale: fractions of the plot's width. */
  x: Scale
  /** Vertical scale: pixels. */
  y: Scale
  /** The category scale (x when vertical, y when horizontal), and the value scale. */
  cat: Scale
  val: NumberScale
  /** Every x position, in order. */
  xs: XValue[]
  xIndex: (x: XValue) => number
  locale: string
  timeZone: string
  format: (key: string) => (value: number) => string
  indexBase: number | undefined
  /**
   * The plot width bars are sized for: the measured width, or before the script a narrow one (at most
   * 320px), so bars never touch on a phone before the page measures itself.
   */
  markWidth: number
}

export type { BandScale, NumberScale, NumberFormat }
