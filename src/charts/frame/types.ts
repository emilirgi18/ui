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
}

/** A mark's outline for the cursor: a bar (centred on a fraction, or spanning fractions) or a point. */
export type Shape =
  | { kind: 'vbar'; fx: number; half: number; y0: number; y1: number }
  | { kind: 'hbar'; fx0: number; fx1: number; y0: number; y1: number }
  | { kind: 'point'; fx: number; y: number; r: number }
  | { kind: 'column'; fx: number }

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
