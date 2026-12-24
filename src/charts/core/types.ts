/** A field name, or a function that reads a value from a row (functions need a client component). */
export type Accessor<R> = string | ((row: R, index: number) => unknown)

/** An x value once read: a number (time as epoch milliseconds) or a category. */
export type XValue = number | string

export type XScaleKind = 'linear' | 'log' | 'time' | 'band' | 'point'
export type YScaleKind = 'linear' | 'log'

/** How rows with the same x in one series are combined. */
export type Aggregate = 'sum' | 'mean' | 'min' | 'max' | 'last'

/** `Intl.NumberFormat` options, or a function (from a client component). */
export type NumberFormat = Intl.NumberFormatOptions | ((value: number) => string)

/** `Intl.DateTimeFormat` options for dates, `Intl.NumberFormat` options for numbers, or a function. */
export type XFormat = Intl.DateTimeFormatOptions | Intl.NumberFormatOptions | ((value: XValue) => string)

/** One series of a layer: which field holds its values, and optionally its name, colour and format. */
export type SeriesSpec<R> = {
  y: Accessor<R>
  /** A stable key; colours follow it. Defaults to the field name. */
  key?: string
  /** The name shown in the legend, readout and table. Defaults to the key. */
  label?: string
  /** A colour slot, 1–8. */
  color?: number
  format?: NumberFormat
}

/** One field or accessor (one series), or several fields or series (wide rows). */
export type YInput<R> = Accessor<R> | ReadonlyArray<string | SeriesSpec<R>>

export interface Point {
  x: XValue
  /** The drawn value: after `index`, or null for a gap. */
  y: number | null
  /** The value as the rows gave it (combined when several rows share an x). */
  value: number | null
  /** The first row this point came from. */
  row: number
}

export interface Series {
  key: string
  label: string
  /** 1–8 categorical, 0 the emphasis grey (folded "Other" and series not highlighted). */
  slot: number
  /** The slot the app asked for, before assignment. */
  wanted?: number
  points: Point[]
  format?: NumberFormat
  /** The folded "Other" series. */
  other?: boolean
  /** Colour classes in place of the slot's (diverging, sequential and status tones). */
  paint?: { fill: string; bg: string; stroke?: string }
  /** The drawn value's words when it differs from the value (an index, a share), shown before it. */
  yFormat?: (y: number) => string
  /** The legend swatch, when it differs from the layer's (a bullet's target is a line). */
  swatch?: 'block' | 'line' | 'dot'
}
