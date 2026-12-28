import { fill } from '../../lib/fill.js'
import { axisFormatter, numberFormatter, timeTickText, xFormatter } from '../core/format.js'
import type { IndexOptions } from '../core/rebase.js'
import { assignSlots, detectX, read, toX, xValues } from '../core/rows.js'
import {
  bandScale,
  isBand,
  linearScale,
  logScale,
  pointScale,
  timeScale,
  type NumberScale,
  type Scale,
} from '../core/scale.js'
import { summary } from '../core/summary.js'
import { textWidth, truncate } from '../core/text.js'
import { niceDomain, niceLogDomain } from '../core/ticks.js'
import { allMidnight, timeTicks, type TimeUnit } from '../core/time.js'
import type {
  Accessor,
  NumberFormat,
  Point,
  Series,
  XFormat,
  XScaleKind,
  XValue,
  YScaleKind,
} from '../core/types.js'
import { defaultLabels, type ChartLabels } from '../labels.js'
import type { Found } from './layers.js'
import type { Frame, Item, LayerInput, LegendItem, Orientation, Prepared } from './types.js'

export const FONT = 13
const GAP = 8

/** A value's place on a scale: a band's centre, or the mapped number. */
export const at = (scale: Scale, value: XValue): number =>
  isBand(scale) ? scale.centre(value) : scale.map(value as number)

export interface FrameOptions<R> {
  /** The rows to draw, one object a record. */
  data: readonly R[]
  /** The field (or a function of the row) placed along the x axis: dates, numbers or categories. */
  x?: Accessor<R>
  /**
    The x axis's kind: time, linear, log, band (categories) or point. Read from the first values without it:
    dates make time, numbers linear, the rest band.
  */
  xScale?: XScaleKind
  /** linear (the default), or log for values that span powers of ten. */
  yScale?: YScaleKind
  /** The x axis's ends, `[from, to]`; either may be undefined to keep the data's. Ignored for categories. */
  xDomain?: [unknown, unknown]
  /** The value axis's ends, `[low, high]`; either may be undefined to keep the data's. */
  yDomain?: [number | undefined, number | undefined]
  /**
    How values are written on the axis, in the readout and in the table: `Intl.NumberFormat` options, or a
    function from a client component.
  */
  format?: NumberFormat
  /**
    How x values are written: `Intl.DateTimeFormat` options for dates, `Intl.NumberFormat` options for
    numbers, or a function.
  */
  xFormat?: XFormat
  /**
    The x values' name: read out with each one, and the table's first heading. The field's name without it.
  */
  xLabel?: string
  /** The value axis's title, written above it. */
  yLabel?: string
  /** Sets how numbers and dates are written. Default 'en-GB'. */
  locale?: string
  /** The zone dates are read and written in, so the server and every browser agree. Default 'UTC'. */
  timeZone?: string
  /** The plot's height in px. By default 300, or what the rows need (horizontal bars, a heatmap). */
  height?: number
  /** The width the server lays it out at, 640 by default; once the script runs, the box's own width. */
  width?: number
  /** Colour slots (1 to 8) by series key, so a series keeps its colour across charts and filters. */
  colors?: Record<string, number>
  /** A series key: that series keeps its colour and every other turns grey. */
  highlight?: string
  /** The most series drawn, 8 by default; past it the smallest are summed into one "Other". */
  maxSeries?: number
  /** Name lines at their right ends when they sit apart (default true); off where a legend serves several charts. */
  endLabels?: boolean
  /**
   * How scatter and strip marks draw: `auto` (default) on a canvas past 5,000 marks once the script
   * runs, else SVG; `svg` or `canvas` to choose. Lines and areas are always SVG, cut per pixel column.
   */
  renderer?: 'auto' | 'svg' | 'canvas'
  /**
    Draws every series as a share of its own first value (or of `at`), so measures of different size compare.
  */
  index?: boolean | IndexOptions
  /** vertical (the default), or horizontal for bars along long category names. */
  orientation?: Orientation
  /** Its words, for another language: every word the chart writes or reads out (`chartLabels` lists them). */
  labels?: Partial<ChartLabels>
}

/** Bars side by side in one category: a stacked layer draws one, a grouped one a bar a series. */
const barsPerRow = (layers: (Prepared | null)[]) =>
  Math.max(1, ...layers.map((p) => (p?.band ? (p.perRow ?? (p.stacked ? 1 : p.series.length)) : 1)))

export interface Tick {
  pos: number
  text: string
  /** Hidden on a narrow box before the width is measured. */
  narrow?: boolean
  anchor?: 'start' | 'middle' | 'end'
}

export interface EndLabel {
  key: string
  text: string
  slot: number
  y: number
}

/**
 * Names at the line ends, when every layer that asks for them can have them: each line's last value
 * at least 16px from the next, and the names no wider than a quarter of the chart.
 */
function endLabels(layers: (Prepared | null)[], val: NumberScale, width: number): EndLabel[] | null {
  const asking = layers.filter((p): p is Prepared => !!p && p.ends === true)
  if (asking.length === 0) return null
  const ends: EndLabel[] = []
  for (const p of asking)
    for (const s of p.series) {
      const last = [...s.points].reverse().find((pt) => pt.y !== null)
      if (!last || last.y === null) return null
      ends.push({ key: s.key, text: s.label, slot: s.slot, y: val.map(last.y) })
    }
  if (ends.length < 2) return null
  ends.sort((a, b) => a.y - b.y)
  for (let i = 1; i < ends.length; i++)
    if ((ends[i] as EndLabel).y - (ends[i - 1] as EndLabel).y < 16) return null
  if (Math.max(...ends.map((e) => textWidth(e.text, FONT))) > width / 4) return null
  return ends
}

export interface Built {
  frame: Frame
  layers: (Prepared | null)[]
  /** Every drawn series, in layer order. */
  series: Series[]
  dropped: Series[]
  /** Columns the table view adds after the series (bands, ranges). */
  table: Series[]
  notes: string[]
  labels: ChartLabels
  left: number
  right: number
  catTicks: Tick[]
  valTicks: Tick[]
  /** Where the value axis crosses zero (px when vertical, a fraction when horizontal), if in range. */
  zero: number | null
  xText: (x: XValue) => string
  valueText: (series: Series, point: Point | undefined) => string
  /** The chart's own value format. */
  format: (value: number) => string
  /** Looks up a series' point at an x. */
  pointAt: (key: string, x: XValue) => Point | undefined
  /** The same object while the data and settings are the same, whatever the width. */
  dataKey: object
  empty: boolean
  summary: string
  axisTitle?: string
  xName: string
  xKind: XScaleKind
  /** Line names at the right edge, in place of the legend for those lines. */
  ends: EndLabel[] | null
  /** Marks one a row (scatter, strip), or null when the keys step through x values. */
  items: Stop[] | null
  /** Each series' items (indexes into `items`) in reading order: by x, then by value. */
  order: Map<string, number[]>
  /** Each item's place across (0–1). */
  place: number[]
  /** A pie or donut: no axes. */
  polar: boolean
  /** Legend entries from a layer, in place of one a series. */
  legend: LegendItem[] | null
  /** A grid's row names down the left, or null. */
  rowTicks: Tick[] | null
  /** A bubble chart's size key. */
  sizeKey: { label: string; steps: { r: number; text: string }[] } | null
  /** The x axis' name under the plot, when a layer asks for it. */
  xTitle?: string
}

/** An item, the layer it came from and its index there. */
export interface Stop {
  item: Item
  layer: number
  local: number
}

const unitOfGaps = (xs: number[]): TimeUnit => {
  const gaps = xs
    .slice(1)
    .map((v, i) => v - (xs[i] as number))
    .sort((a, b) => a - b)
  const g = gaps[Math.floor(gaps.length / 2)] ?? 864e5
  return g >= 3e10 ? 'year' : g >= 2.3e9 ? 'month' : g >= 8e7 ? 'day' : g >= 3e6 ? 'hour' : 'minute'
}

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** Lays out a chart: prepares the layers, assigns colours, builds the scales and the axes' ticks. */
interface FromData {
  xs: XValue[]
  xIdx: Map<XValue, number>
  lookup: (key: string) => Map<XValue, Point>
  items: Stop[]
  order: Map<string, number[]> | null
}
const fromData = new WeakMap<readonly (Prepared | null)[], FromData>()

/** What every layer reads: the rows and the chart's settings, never its width. */
function layerInput<R>(options: FrameOptions<R>): LayerInput {
  const locale = options.locale ?? 'en-GB'
  const timeZone = options.timeZone ?? 'UTC'
  const labels = { ...defaultLabels, ...options.labels }
  const orientation = options.orientation ?? 'vertical'
  const data = options.data ?? []
  const x = options.x
  const xKind: XScaleKind =
    options.xScale ??
    (x === undefined ? 'linear' : detectX(data.slice(0, 50).map((row, i) => read(row, x, i))))
  const index = options.index === true ? {} : options.index || undefined
  return {
    data,
    x: x as Accessor<unknown> | undefined,
    xKind,
    timeZone,
    locale,
    index,
    maxSeries: options.maxSeries ?? 8,
    format: options.format,
    labels,
    orientation,
    colors: options.colors,
    highlight: options.highlight,
    renderer: options.renderer ?? 'auto',
  }
}

/** Each layer's series, marks and words: done once per data and settings, so a resize skips it. */
export function prepareLayers<R>(options: FrameOptions<R>, found: Found[]): (Prepared | null)[] {
  const input = layerInput(options)
  return found.map((f) => (f.descriptor ? f.descriptor.prepare(f.element.props as never, input) : null))
}

export function buildChart<R>(
  options: FrameOptions<R>,
  found: Found[],
  measured: number | null,
  prepared: readonly (Prepared | null)[] = prepareLayers(options, found),
): Built {
  const { locale, timeZone, labels, orientation, xKind, index } = layerInput(options)
  const horizontal = orientation === 'horizontal'
  const x = options.x
  const raw = prepared

  // colours follow the series key across every layer
  const everyone = raw.flatMap((p) => (p ? [...p.series, ...p.dropped] : []))
  // a series with its own paint (diverging tones, a target) takes no slot
  const slots = new Map(
    assignSlots(
      everyone.filter((s) => !s.paint),
      options.colors,
      options.highlight,
    ).map((s) => [s.key, s.slot]),
  )
  const withSlot = (s: Series) => ({ ...s, slot: s.other ? 0 : (slots.get(s.key) ?? s.slot) })
  const layers = raw.map(
    (p) => p && { ...p, series: p.series.map(withSlot), dropped: p.dropped.map(withSlot) },
  )
  const series = layers.flatMap((p) => p?.series ?? [])
  const dropped = layers.flatMap((p) => p?.dropped ?? [])
  const table = layers.flatMap((p) => p?.table ?? [])

  // what depends on the data alone is kept with the prepared layers, so a new width reuses it
  let kept = fromData.get(raw)
  if (!kept) {
    const all = [...series, ...dropped, ...table]
    const xs = xValues(all, xKind)
    // a series' points by x, made the first time something asks (scatters never do)
    const made = new Map<string, Map<XValue, Point>>()
    const lookup = (key: string) => {
      let m = made.get(key)
      if (!m) {
        m = new Map((all.find((t) => t.key === key)?.points ?? []).map((p) => [p.x, p]))
        made.set(key, m)
      }
      return m
    }
    // one mark a row: every item in layer order
    const items: Stop[] = []
    layers.forEach((p, li) => p?.items?.forEach((item, local) => items.push({ item, layer: li, local })))
    kept = { xs, xIdx: new Map(xs.map((v, i) => [v, i])), lookup, items, order: null }
    fromData.set(raw, kept)
  }
  const { xs, xIdx, lookup, items } = kept

  const band = xKind === 'band' || layers.some((p) => p?.band)
  const point = xKind === 'point' && !layers.some((p) => p?.band)
  const timeLike = xKind === 'time'
  const empty = !series.some((s) => s.points.some((p) => p.y !== null))

  // value domain
  let lo = Infinity
  let hi = -Infinity
  for (const p of layers) if (p?.extent) [lo, hi] = [Math.min(lo, p.extent[0]), Math.max(hi, p.extent[1])]
  if (layers.some((p) => p?.zero)) [lo, hi] = [Math.min(lo, 0), Math.max(hi, 0)]
  if (!Number.isFinite(lo)) [lo, hi] = [0, 1]
  const [dlo, dhi] = options.yDomain ?? []
  // a grid of cells: its height follows its rows
  const grid = layers.find((p) => p?.rows)
  const height =
    options.height ??
    (grid?.rows
      ? 12 + grid.rows.length * (grid.rowHeight ?? 28) + 28
      : layers.some((p) => p?.polar)
        ? 240
        : horizontal
          ? Math.max(120, 40 + xs.length * Math.max(36, 14 + barsPerRow(layers) * 22))
          : 300)
  const top = 12 + Math.max(0, ...layers.map((p) => p?.room?.top ?? 0))
  const bottom = height - 28
  const log = options.yScale === 'log'
  const indexed = index !== undefined
  const valueFormat = options.format ?? series[0]?.format

  // x words
  const dateOnly = timeLike && allMidnight(xs.filter(finite), timeZone)
  const xText =
    layers.find((p) => p?.xText)?.xText ??
    xFormatter(
      timeLike ? 'time' : xKind === 'linear' || xKind === 'log' ? 'number' : 'category',
      locale,
      timeZone,
      options.xFormat,
      dateOnly,
    )
  const polar = layers.some((p) => p?.polar)
  const catTextsFull = band || point ? xs.map((v) => xText(v)) : []
  const decideWidth = options.width ?? 640
  let right = 12 + Math.max(0, ...layers.map((p) => p?.room?.right ?? 0))

  // the value axis: its tick count follows the plot's length; its words set the gutter when vertical
  const valueAxis = (count: number) => {
    // rounded out at a finer step than the ticks, so a short axis does not double its range
    let domain: [number, number] = log
      ? niceLogDomain(lo > 0 ? lo : 1, hi)
      : niceDomain(lo, hi, Math.max(count, 5))
    if (dlo !== undefined || dhi !== undefined) domain = [dlo ?? domain[0], dhi ?? domain[1]]
    const range: [number, number] = horizontal ? [0, 1] : [bottom, top]
    const scale: NumberScale = log ? logScale(domain, range) : linearScale(domain, range)
    const ticks = scale.ticks(count)
    const own = layers.find((p) => p?.axis)?.axis
    const base = indexed
      ? numberFormatter(locale, { maximumFractionDigits: 1 })
      : axisFormatter(locale, own?.format ?? valueFormat, ticks)
    const format = own?.abs ? (v: number) => base(Math.abs(v)) : base
    return { domain, scale, ticks, format }
  }
  let left: number
  let plotWidth: number
  let axis: ReturnType<typeof valueAxis>
  let ends: EndLabel[] | null = null
  if (polar) {
    // a pie: no axes, the plot the whole width
    axis = valueAxis(2)
    left = 0
    right = 0
    plotWidth = measured ?? decideWidth
  } else if (grid?.rows) {
    // row names down the left; no value axis
    axis = valueAxis(2)
    left = Math.min(
      Math.max(0, ...grid.rows.map((r) => textWidth(r, FONT))) + GAP + 4,
      Math.round(decideWidth * 0.4),
    )
    plotWidth = measured ?? Math.max(120, decideWidth - left - right)
  } else if (horizontal) {
    const widest = Math.max(0, ...catTextsFull.map((t) => textWidth(t, FONT)))
    left = Math.min(widest + GAP + 4, Math.round(decideWidth * 0.4))
    plotWidth = measured ?? Math.max(120, decideWidth - left - right)
    axis = valueAxis(Math.max(2, Math.floor(plotWidth / 96)))
  } else {
    axis = valueAxis(Math.max(2, Math.round((bottom - top) / 56)))
    left = Math.max(24, ...axis.ticks.map((v) => textWidth(axis.format(v), FONT) + GAP + 2))
    ends = options.endLabels === false ? null : endLabels(layers, axis.scale, decideWidth)
    if (ends) right = Math.max(right, ...ends.map((e) => textWidth(e.text, FONT) + 22))
    plotWidth = measured ?? Math.max(120, decideWidth - left - right)
  }
  const { domain, scale: val, ticks: valTickValues, format: tickFormat } = axis

  // category scale
  let cat: Scale
  const catRange: [number, number] = horizontal ? [top, bottom] : [0, 1]
  const padding = layers.find((p) => p?.bandPadding)?.bandPadding
  if (band) cat = bandScale(xs, catRange, padding?.[0] ?? (horizontal ? 0.3 : 0.2), padding?.[1] ?? 0.1)
  else if (point) cat = pointScale(xs, catRange)
  else {
    const nums = xs.filter(finite)
    let [a, b] = [Math.min(...nums), Math.max(...nums)]
    const [xa, xb] = options.xDomain ?? []
    const fa = xa === undefined ? null : toX(xa, xKind, timeZone)
    const fb = xb === undefined ? null : toX(xb, xKind, timeZone)
    if (finite(fa)) a = fa
    if (finite(fb)) b = fb
    for (const p of layers) if (p?.xExtent) [a, b] = [Math.min(a, p.xExtent[0]), Math.max(b, p.xExtent[1])]
    if (!Number.isFinite(a)) [a, b] = [0, 1]
    if (a === b) [a, b] = timeLike ? [a - 864e5, b + 864e5] : [a - 1, b + 1]
    cat =
      xKind === 'log'
        ? logScale([a, b], [0, 1])
        : timeLike
          ? timeScale([a, b], [0, 1])
          : linearScale([a, b], [0, 1])
  }

  // category ticks
  const catTicks: Tick[] = []
  const catPx = horizontal ? 1 : plotWidth
  const colTicks = layers.find((p) => p?.colTicks)?.colTicks
  if (colTicks && isBand(cat)) {
    // the layer's own column words (a calendar's months), each from its column's start
    let lastEnd = -Infinity
    for (const t of colTicks) {
      const pos = cat.map(t.x)
      const px = pos * catPx
      if (px < lastEnd + GAP) continue
      catTicks.push({ pos, text: t.text, anchor: 'start' })
      lastEnd = px + textWidth(t.text, FONT)
    }
  } else if (isBand(cat)) {
    const stepPx = cat.step * catPx
    const widest = Math.max(0, ...catTextsFull.map((t) => textWidth(t, FONT)))
    // each its own mark (not dates): shortened while there is room for a word, then every other
    const every =
      horizontal || (!timeLike && stepPx - GAP >= 56)
        ? 1
        : Math.max(1, Math.ceil((widest + GAP) / Math.max(1, stepPx)))
    const room = horizontal ? left - GAP : Math.max(24, stepPx * every - GAP)
    let texts = catTextsFull
    if (timeLike && !horizontal) {
      const unit = unitOfGaps(xs as number[])
      texts = xs.map((v, i) =>
        timeTickText(v as number, i ? (xs[i - 1] as number) : undefined, unit, locale, timeZone),
      )
    }
    xs.forEach((v, i) => {
      if (i % every) return
      catTicks.push({
        pos: cat.centre(v),
        text: truncate(texts[i] ?? '', room, FONT),
        narrow: !measured && !horizontal && (i / every) % 2 === 1,
      })
    })
  } else {
    const n = Math.max(3, Math.floor(plotWidth / 80))
    const [a, b] = cat.domain as [number, number]
    if (timeLike) {
      const { ticks, unit } = timeTicks(a, b, n, timeZone, locale)
      ticks.forEach((t, i) =>
        catTicks.push({
          pos: cat.map(t),
          text: timeTickText(t, ticks[i - 1], unit, locale, timeZone),
          narrow: !measured && i % 2 === 1,
        }),
      )
    } else {
      const f = xFormatter('number', locale, timeZone, options.xFormat, false)
      ;(cat as NumberScale)
        .ticks(n)
        .forEach((t, i) => catTicks.push({ pos: cat.map(t), text: f(t), narrow: !measured && i % 2 === 1 }))
    }
  }
  // keep the end labels inside the plot (a layer's own words keep their anchor)
  if (!horizontal && !colTicks)
    for (const t of catTicks) {
      const half = textWidth(t.text, FONT) / 2 / plotWidth
      t.anchor =
        t.pos - half < -left / plotWidth ? 'start' : t.pos + half > 1 + right / plotWidth ? 'end' : 'middle'
    }

  const valTicks: Tick[] = valTickValues.map((v, i) => {
    const pos = val.map(v)
    const text = tickFormat(v)
    const half = horizontal ? textWidth(text, FONT) / 2 / plotWidth : 0
    return {
      pos,
      text,
      narrow: horizontal && !measured && i % 2 === 1,
      anchor: !horizontal
        ? undefined
        : pos - half < -left / plotWidth
          ? 'start'
          : pos + half > 1 + right / plotWidth
            ? 'end'
            : 'middle',
    }
  })
  // a measured horizontal axis: drop the words that would touch, keeping the ends (the grid lines stay);
  // when even the two ends touch, the last alone
  if (horizontal && measured && valTicks.length > 2) {
    const span = (t: Tick): [number, number] => {
      const w = textWidth(t.text, FONT)
      const at = t.pos * plotWidth
      return t.anchor === 'start'
        ? [at, at + w]
        : t.anchor === 'end'
          ? [at - w, at]
          : [at - w / 2, at + w / 2]
    }
    const clear = (a: Tick, b: Tick) => span(b)[0] >= span(a)[1] + GAP
    const first = valTicks[0] as Tick
    const last = valTicks[valTicks.length - 1] as Tick
    const kept = [first]
    for (const t of valTicks.slice(1, -1)) if (clear(kept[kept.length - 1] as Tick, t)) kept.push(t)
    while (kept.length > 1 && !clear(kept[kept.length - 1] as Tick, last)) kept.pop()
    if (!clear(first, last)) kept.length = 0
    kept.push(last)
    for (const t of valTicks) if (!kept.includes(t)) t.text = ''
  }
  const zeroIn = domain[0] <= 0 && domain[1] >= 0 && !log && !polar && !grid?.rows ? val.map(0) : null
  if (grid?.rows) valTicks.length = 0
  if (polar) {
    catTicks.length = 0
    valTicks.length = 0
  }

  const formats = new Map<string, (v: number) => string>()
  const formatOf = (key: string) => {
    let f = formats.get(key)
    if (!f) {
      const s = [...series, ...dropped, ...table].find((t) => t.key === key)
      formats.set(key, (f = numberFormatter(locale, s?.format ?? options.format)))
    }
    return f
  }
  const indexText = numberFormatter(locale, { maximumFractionDigits: 1 })
  const valueText = (s: Series, p: Point | undefined) => {
    if (!p || p.value === null) return labels.noValue
    const real = formatOf(s.key)(p.value)
    const drawn = s.yFormat ?? (indexed ? indexText : undefined)
    return drawn && p.y !== null && p.y !== p.value ? `${drawn(p.y)} · ${real}` : real
  }

  const frame: Frame = {
    orientation,
    height,
    top,
    bottom,
    plotWidth,
    measured: measured !== null,
    x: horizontal ? val : cat,
    y: horizontal ? cat : val,
    cat,
    val,
    xs,
    xIndex: (v) => xIdx.get(v) ?? -1,
    locale,
    timeZone,
    format: formatOf,
    indexBase: indexed ? (index?.base ?? 100) : undefined,
    markWidth: measured ?? Math.min(plotWidth, 320),
  }

  const values = series.flatMap((s) => s.points.map((p) => p.value).filter(finite))
  const firstFormat = formatOf(series[0]?.key ?? '')
  const xName = options.xLabel ?? (typeof x === 'string' ? x : labels.x)
  const axisTitle =
    options.yLabel ??
    (indexed
      ? index?.at === undefined
        ? fill(labels.indexAxis, { base: index?.base ?? 100 })
        : fill(labels.indexAt, {
            at: xText(toX(index.at, xKind, timeZone) ?? String(index.at)),
            base: index?.base ?? 100,
          })
      : undefined)
  // each series' items in reading order: by place across, then value; every scale keeps that order
  // at any width, so it is worked out once
  const place = items.map((stop) => at(cat, stop.item.x))
  if (!kept.order) {
    const order = new Map<string, number[]>()
    items.forEach((stop, i) => {
      const list = order.get(stop.item.key)
      if (list) list.push(i)
      else order.set(stop.item.key, [i])
    })
    for (const list of order.values())
      list.sort(
        (a, b) =>
          (place[a] as number) - (place[b] as number) ||
          (items[a] as Stop).item.y - (items[b] as Stop).item.y,
      )
    kept.order = order
  }
  const order = kept.order

  const own = layers.find((p) => p?.summary)?.summary
  return {
    frame,
    layers,
    series,
    dropped,
    table,
    items: items.length ? items : null,
    order,
    place,
    polar,
    legend: layers.find((p) => p?.legend)?.legend?.(frame) ?? null,
    sizeKey: layers.find((p) => p?.sizeKey)?.sizeKey ?? null,
    rowTicks: grid?.rows
      ? grid.rows.map((text, i) => ({
          pos: top + (i + 0.5) * ((bottom - top) / (grid.rows?.length ?? 1)),
          text: truncate(text, left - GAP, FONT),
        }))
      : null,
    xTitle: layers.some((p) => p?.xTitle) && !horizontal ? xName : undefined,
    notes: layers.flatMap((p) => p?.notes?.({ x: xText, y: formatOf('') }) ?? []),
    labels,
    left,
    right,
    catTicks,
    valTicks,
    zero: zeroIn,
    xText,
    valueText,
    format: formatOf(''),
    pointAt: (key, at) => lookup(key).get(at),
    dataKey: kept,
    empty,
    summary: own
      ? own({ x: xText, y: formatOf('') })
      : summary(labels.summary, {
          kind: labels.kind,
          names: series.map((s) => s.label),
          from: xs.length ? xText(xs[0] as XValue) : '',
          to: xs.length ? xText(xs[xs.length - 1] as XValue) : '',
          min: values.length ? firstFormat(Math.min(...values)) : '',
          max: values.length ? firstFormat(Math.max(...values)) : '',
        }),
    axisTitle,
    xName,
    xKind,
    ends,
  }
}
