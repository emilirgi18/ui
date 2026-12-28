'use client'
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { buttonVariants } from '../foundations/buttonStyles.js'
import { focusRing } from '../lib/compose.js'
import { fill as fillText } from '../lib/fill.js'
import { useHydrated } from '../lib/hydrated.js'
import { cx, paintOf, stroke } from './colors.js'
import { toCsv } from './core/csv.js'
import { num, pct } from './core/paths.js'
import { isBand } from './core/scale.js'
import type { Series, XValue } from './core/types.js'
import { FrameContext, LayerSlot } from './frame/context.js'
import { readLayers } from './frame/layers.js'
import { at, buildChart, FONT, prepareLayers, type Built, type FrameOptions } from './frame/layout.js'
import {
  CategoryGutter,
  ItemTable,
  Legend,
  PlotAxes,
  TableView,
  ValueGutter,
  type ItemRows,
  type Swatch,
} from './frame/parts.js'
import type { Frame, Shape } from './frame/types.js'

export interface ChartProps<R> extends FrameOptions<R> {
  /** What the chart shows ("Orders per month"): its caption, and the start of its summary. */
  title: string
  /** A line under the title: the source, a caveat, the unit. */
  description?: ReactNode
  /** Keeps the title and description for screen readers only (a card with its own heading). */
  hideTitle?: boolean
  /** The legend: shown for two or more series unless their lines are named at their ends. */
  legend?: boolean
  /** Shown in the plot's place when there is nothing to draw ("No data to show"). */
  empty?: ReactNode
  /** Keeps the last drawing, dimmed, while new data loads. */
  pending?: boolean
  /**
   * Data that keeps arriving (`useRollingData`): shows a Pause button that holds the drawing still
   * while rows go on arriving, and keeps the keys on the same x value as the window moves. Updates
   * are not announced; the readout and the table give the current values.
   */
  live?: boolean
  /** Classes for the figure, merged with its own. */
  className?: string
  /** The layers: `Bars`, `Line`, `Area`, `Points`, `ReferenceLine`, `Band` and the like. */
  children?: ReactNode
}

interface Cursor {
  xi: number
  si: number
  /** The x value under the cursor, so a live chart keeps it while rows come and go. */
  x?: XValue
  /** The pointer or keys are on one series (not just an x). */
  one: boolean
}

const nearestIndex = (built: Built, fx: number, py: number): number => {
  const { frame } = built
  const n = frame.xs.length
  if (n === 0) return -1
  const horizontal = frame.orientation === 'horizontal'
  const pos = horizontal ? py : fx
  if (isBand(frame.cat)) {
    const v = frame.cat.invert(pos)
    return v === undefined ? -1 : frame.xIndex(v)
  }
  let best = 0
  let gap = Infinity
  frame.xs.forEach((v, i) => {
    const d = Math.abs(at(frame.cat, v) - pos)
    if (d < gap) [best, gap] = [i, d]
  })
  return best
}

function anchorOf(shape: Shape | null, frame: Frame): { fx: number; y: number } {
  if (!shape) return { fx: 0.5, y: frame.top }
  switch (shape.kind) {
    case 'vbar':
      return { fx: shape.fx, y: Math.min(shape.y0, shape.y1) }
    case 'hbar':
      return { fx: Math.max(shape.fx0, shape.fx1), y: (shape.y0 + shape.y1) / 2 }
    case 'point':
    case 'arc':
      return { fx: shape.fx, y: shape.y }
    default:
      return { fx: shape.fx, y: frame.top + 8 }
  }
}

function Outline({ shape }: { shape: Shape }) {
  const ring = 'fill-none stroke-ink'
  switch (shape.kind) {
    case 'vbar': {
      const y = Math.min(shape.y0, shape.y1)
      return (
        <svg x={pct(shape.fx)} overflow="visible">
          <rect
            x={num(-shape.half - 3)}
            y={num(y - 3)}
            width={num(shape.half * 2 + 6)}
            height={num(Math.abs(shape.y1 - shape.y0) + 6)}
            rx="6"
            strokeWidth="2"
            className={ring}
          />
        </svg>
      )
    }
    case 'hbar': {
      const a = Math.min(shape.fx0, shape.fx1)
      return (
        <rect
          x={pct(a)}
          y={num(Math.min(shape.y0, shape.y1) - 3)}
          width={pct(Math.abs(shape.fx1 - shape.fx0))}
          height={num(Math.abs(shape.y1 - shape.y0) + 6)}
          strokeWidth="2"
          className={ring}
        />
      )
    }
    case 'point':
      return (
        <circle cx={pct(shape.fx)} cy={num(shape.y)} r={num(shape.r + 3)} strokeWidth="2" className={ring} />
      )
    case 'arc':
      return (
        <svg x="50%" y={num(shape.cy)} overflow="visible">
          <path d={shape.d} strokeWidth="2" strokeLinejoin="round" className={ring} />
        </svg>
      )
    default:
      return null
  }
}

/** The readout beside the active mark: placed in the browser only, through its style object. */
function Readout({
  fx,
  y,
  heading,
  rows,
}: {
  fx: number
  y: number
  heading: string
  rows: { key: string; label: string; text: string; bg: string; swatch: Swatch | null; active: boolean }[]
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const right = fx > 0.6
    el.style.left = right ? 'auto' : `calc(${num(fx * 100)}% + 14px)`
    el.style.right = right ? `calc(${num((1 - fx) * 100)}% + 14px)` : 'auto'
    el.style.top = `${Math.max(0, y - 12)}px`
  }, [fx, y])
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute z-10 min-w-36 max-w-64 rounded-box border border-line bg-surface px-3 py-2 text-small shadow-overlay"
    >
      <p className="mb-1 font-medium text-ink">{heading}</p>
      <ul className="grid gap-0.5">
        {rows.map((r) => (
          <li key={r.key} className={cx('flex items-center gap-2', r.active ? 'text-ink' : 'text-muted')}>
            <span
              className={cx(
                'inline-block shrink-0 forced-color-adjust-none',
                r.swatch === null
                  ? 'w-3'
                  : r.swatch === 'line'
                    ? 'h-0.5 w-3 rounded-full'
                    : r.swatch === 'dot'
                      ? 'size-2 rounded-full'
                      : 'size-2.5 rounded-[2px]',
                r.bg,
              )}
            />
            <span className={cx('tabular-nums', r.active && 'font-semibold')}>{r.text}</span>
            <span className="truncate">{r.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const fileName = (title: string) =>
  (title
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase() || 'chart') + '.csv'

/**
 * The chart frame: scales from the data, axes, legend, readout, keys and the table view, with its
 * layers inside. Draws on the server; the readout and keys come with the page's script.
 */
export function Chart<R>(props: ChartProps<R>) {
  const { title, description, hideTitle, legend, empty, pending, className, live } = props
  const [measured, setMeasured] = useState<number | null>(null)
  const [held, setCursor] = useState<Cursor | null>(null)
  // paused: the props as they were, drawn while new ones arrive
  const [frozen, setFrozen] = useState<ChartProps<R> | null>(null)
  const [announce, setAnnounce] = useState('')
  const [touch, setTouch] = useState(false)
  const plotRef = useRef<HTMLDivElement>(null)
  const last = useRef<Cursor | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const hydrated = useHydrated()
  const id = useId()

  useLayoutEffect(() => {
    const el = plotRef.current
    if (!el) return
    const set = () => {
      const w = Math.round(el.getBoundingClientRect().width)
      if (w > 0) setMeasured((m) => (m === w ? m : w))
    }
    set()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(set)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!touch || !held) return
    const away = (e: Event) => {
      if (!plotRef.current?.contains(e.target as Node)) setCursor(null)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [touch, held])

  useEffect(() => () => clearTimeout(timer.current), [])

  const shown = live && frozen ? frozen : props
  // layers prepared once per data and settings, laid out once per width: the pointer and keys
  // redraw only the readout, and a resize skips reading the rows again
  const found = useMemo(() => readLayers(shown.children), [shown])
  const prepared = useMemo(() => prepareLayers(shown, found), [shown, found])
  const built = useMemo(
    () => buildChart(shown, found, measured, prepared),
    [shown, found, measured, prepared],
  )
  const { frame, layers, series, labels } = built
  const horizontal = frame.orientation === 'horizontal'
  const swatchOf = new Map<string, Swatch>()
  for (const p of layers)
    for (const s of p?.series ?? []) swatchOf.set(s.key, s.swatch ?? p?.swatch ?? 'block')
  const crosshair = layers.some((p) => p?.crosshair)

  // items (scatter, strip): the cursor's xi is an item; else an x value and a series
  const items = built.items
  const firstAt = new Map<number, number>()
  items?.forEach((stop, i) => firstAt.has(stop.layer) || firstAt.set(stop.layer, i))
  const keyOf = (c: Cursor) =>
    items ? items[c.xi]?.item.key : series[Math.min(c.si, series.length - 1)]?.key
  const layerOf = (key: string | undefined) => layers.find((p) => p?.series.some((s) => s.key === key))
  const headingOf = (c: Cursor) => {
    if (!items) {
      const x = frame.xs[c.xi]
      const key = keyOf(c)
      const own =
        key === undefined || x === undefined ? undefined : layerOf(key)?.headingAt?.(x, key, built.xText)
      return own ?? (x === undefined ? '' : built.xText(x))
    }
    const stop = items[c.xi]
    if (!stop) return ''
    const named = layers[stop.layer]?.itemHeading === 'named'
    return (
      stop.item.label ?? (named ? `${built.xName} ${built.xText(stop.item.x)}` : built.xText(stop.item.x))
    )
  }
  const shapeOf = (c: Cursor): Shape | null => {
    const key = keyOf(c)
    if (key === undefined) return null
    if (items) {
      const stop = items[c.xi]
      return stop ? (layers[stop.layer]?.shape?.(frame, stop.local, key) ?? null) : null
    }
    const shape = layerOf(key)?.shape?.(frame, c.xi, key) ?? null
    if (shape || !crosshair) return shape
    const x = frame.xs[c.xi]
    return x === undefined ? null : { kind: 'column', fx: at(frame.x, x) }
  }
  const describe = (c: Cursor) => {
    if (items) {
      const stop = items[c.xi]
      const s = series.find((t) => t.key === stop?.item.key)
      if (!stop || !s) return ''
      const named = stop.item.label !== undefined ? `; ${built.xName} ${built.xText(stop.item.x)}` : ''
      const more = (stop.item.more ?? []).map((m) => `; ${m.label} ${m.text}`).join('')
      return `${headingOf(c)}: ${s.label} ${built.valueText(s, stop.item)}${named}${more}`
    }
    const x = frame.xs[c.xi]
    const s = series[c.si]
    if (x === undefined || !s) return ''
    const own = layerOf(s.key)
    const name = own?.readoutLabel ?? s.label
    return `${headingOf(c)}: ${name} ${built.valueText(s, built.pointAt(s.key, x))}`
  }
  // live: the cursor stays on its x value while rows arrive and leave (on the oldest once its own is gone)
  const settle = (c: Cursor | null): Cursor | null => {
    if (!c || !live) return c
    if (items) return c.xi < items.length ? c : items.length ? { ...c, xi: items.length - 1 } : null
    if (c.x === undefined) return c
    const xi = frame.xIndex(c.x)
    return xi === c.xi ? c : { ...c, xi: Math.max(0, xi) }
  }
  const cursor = settle(held)
  const firstStop = (): Cursor => {
    if (!items) return { xi: 0, si: 0, one: true }
    const key = series.find((s) => built.order.has(s.key))?.key
    return { xi: key === undefined ? 0 : (built.order.get(key)?.[0] ?? 0), si: 0, one: true }
  }

  const move = (to: Cursor, speak: boolean) => {
    const next = items ? to : { ...to, x: frame.xs[to.xi] }
    setCursor(next)
    last.current = next
    if (speak) {
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setAnnounce(describe(next)), 150)
    }
  }

  const onItemKey = (e: KeyboardEvent<HTMLDivElement>, all: NonNullable<typeof items>) => {
    const c = cursor ?? settle(last.current) ?? firstStop()
    const key = keyOf(c)
    const keys = series.map((s) => s.key).filter((k) => built.order.has(k))
    const list = built.order.get(key ?? '') ?? []
    let k = Math.max(0, list.indexOf(c.xi))
    let target = list
    const page = Math.max(1, Math.round(list.length / 10))
    if (e.key === 'ArrowLeft') k -= 1
    else if (e.key === 'ArrowRight') k += 1
    else if (e.key === 'Home') k = 0
    else if (e.key === 'End') k = list.length - 1
    else if (e.key === 'PageUp') k -= page
    else if (e.key === 'PageDown') k += page
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const next = keys[keys.indexOf(key ?? '') + (e.key === 'ArrowUp' ? -1 : 1)]
      if (next === undefined) return e.preventDefault()
      target = built.order.get(next) ?? []
      const here = built.place[c.xi] ?? 0
      k = 0
      target.forEach((g, j) => {
        if (Math.abs((built.place[g] ?? 0) - here) < Math.abs((built.place[target[k] ?? 0] ?? 0) - here))
          k = j
      })
    } else return false
    e.preventDefault()
    const xi = target[Math.max(0, Math.min(target.length - 1, k))]
    if (xi === undefined || !all[xi]) return true
    move(
      {
        xi,
        si: Math.max(
          0,
          series.findIndex((s) => s.key === all[xi]?.item.key),
        ),
        one: true,
      },
      true,
    )
    return true
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      if (cursor) {
        e.preventDefault()
        setCursor(null)
      }
      return
    }
    if (items) {
      onItemKey(e, items)
      return
    }
    const n = frame.xs.length
    const m = series.length
    if (!n || !m) return
    const c = cursor ?? settle(last.current) ?? { xi: 0, si: 0, one: true }
    let { xi, si } = c
    const page = Math.max(1, Math.round(n / 10))
    // a pie: every arrow steps through its slices
    const along = built.polar
      ? ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']
      : horizontal
        ? ['ArrowUp', 'ArrowDown']
        : ['ArrowLeft', 'ArrowRight']
    const across = built.polar ? [] : horizontal ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
    if (e.key === along[0] || e.key === along[2]) xi -= 1
    else if (e.key === along[1] || e.key === along[3]) xi += 1
    else if (e.key === across[0]) si -= 1
    else if (e.key === across[1]) si += 1
    else if (e.key === 'Home') xi = 0
    else if (e.key === 'End') xi = n - 1
    else if (e.key === 'PageUp') xi -= page
    else if (e.key === 'PageDown') xi += page
    else return
    e.preventDefault()
    move({ xi: Math.max(0, Math.min(n - 1, xi)), si: Math.max(0, Math.min(m - 1, si)), one: true }, true)
  }

  const locate = (e: PointerEvent<HTMLDivElement>): Cursor | null => {
    const el = plotRef.current
    if (!el || (!frame.xs.length && !items)) return null
    const r = el.getBoundingClientRect()
    if (r.width <= 0) return null
    const fx = (e.clientX - r.left) / r.width
    const py = e.clientY - r.top
    for (let i = layers.length - 1; i >= 0; i--) {
      const hit = layers[i]?.hit?.(frame, fx, py)
      if (hit && items && firstAt.has(i)) {
        const xi = (firstAt.get(i) as number) + hit.xi
        return {
          xi,
          si: Math.max(
            0,
            series.findIndex((s) => s.key === items[xi]?.item.key),
          ),
          one: true,
        }
      }
      if (hit) {
        const si = hit.key === undefined ? -1 : series.findIndex((s) => s.key === hit.key)
        return { xi: hit.xi, si: si < 0 ? (cursor?.si ?? 0) : si, one: si >= 0 }
      }
    }
    if (!crosshair) return null
    const xi = nearestIndex(built, fx, py)
    return xi < 0 ? null : { xi, si: cursor?.si ?? 0, one: false }
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    const c = locate(e)
    if (c) move(c, false)
    else if (cursor && !last.current?.one) setCursor(null)
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    setTouch(e.pointerType === 'touch')
    if (e.pointerType !== 'touch') return
    const c = locate(e)
    if (c) move(c, false)
  }
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    let visible = true
    try {
      visible = e.currentTarget.matches(':focus-visible')
    } catch {
      /* an engine without :focus-visible: show the readout */
    }
    if (visible) move(last.current ?? firstStop(), true)
  }

  // the table and its CSV are built once per chart build: a pointer move must not redraw every row
  const tableView = useMemo(() => {
    const tableSeries = [...built.series, ...built.dropped, ...built.table]
    const rawX = (x: XValue) =>
      typeof x === 'number' && built.xKind === 'time' ? new Date(x).toISOString() : x
    const itemRows: ItemRows | null = built.items
      ? (tableRows.get(built.dataKey) ??
        (() => {
          const named = built.items.some((s) => s.item.label !== undefined)
          const keys = new Set(built.items.map((s) => s.item.key))
          const many = keys.size > 1
          const more = built.items.find((s) => s.item.more?.length)?.item.more?.map((m) => m.label) ?? []
          const only = built.series.find((s) => keys.has(s.key))
          const nameOf = built.layers.find((p) => p?.itemName)?.itemName ?? built.labels.name
          const made: ItemRows = {
            header: [
              ...(named ? [nameOf] : []),
              ...(many ? [built.labels.series] : []),
              built.xName,
              many || !only ? built.labels.value : only.label,
              ...more,
            ],
            numeric: [
              ...(named ? [false] : []),
              ...(many ? [false] : []),
              built.xKind === 'linear' || built.xKind === 'log',
              true,
              ...more.map(() => true),
            ],
            rows: built.items.map((stop, i) => {
              const s = built.series.find((t) => t.key === stop.item.key)
              const label = s?.label ?? stop.item.key
              return {
                key: String(i),
                text: [
                  ...(named ? [stop.item.label ?? ''] : []),
                  ...(many ? [label] : []),
                  built.xText(stop.item.x),
                  s ? built.valueText(s, stop.item) : String(stop.item.value),
                  ...more.map((_, j) => stop.item.more?.[j]?.text ?? ''),
                ],
                raw: [
                  ...(named ? [stop.item.label ?? null] : []),
                  ...(many ? [label] : []),
                  rawX(stop.item.x),
                  stop.item.value,
                  ...more.map((_, j) => stop.item.more?.[j]?.value ?? null),
                ],
              }
            }),
          }
          // kept per data: a new width must not write out every row again
          tableRows.set(built.dataKey, made)
          return made
        })())
      : null

    const download = () => {
      const rows = itemRows
        ? [itemRows.header, ...itemRows.rows.map((r) => r.raw)]
        : [
            [built.xName, ...tableSeries.map((s) => s.label)],
            ...built.frame.xs.map((x) => [
              rawX(x),
              ...tableSeries.map((s) => built.pointAt(s.key, x)?.value ?? null),
            ]),
          ]
      const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
      const a = document.createElement('a')
      a.href = url
      a.download = fileName(title)
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    const downloadButton = (
      <button
        type="button"
        onClick={download}
        className={buttonVariants({ variant: 'secondary', size: 'sm' })}
      >
        {built.labels.download}
      </button>
    )
    return itemRows ? (
      <ItemTable
        title={title}
        table={itemRows}
        labels={built.labels}
        after={hydrated && itemRows.rows.length > 0 ? downloadButton : undefined}
      />
    ) : (
      <TableView
        title={title}
        xName={built.xName}
        xs={built.frame.xs as XValue[]}
        series={tableSeries}
        xText={built.xText}
        valueText={built.valueText}
        pointAt={built.pointAt}
        labels={built.labels}
        after={hydrated && built.frame.xs.length > 0 ? downloadButton : undefined}
      />
    )
  }, [built, hydrated, title])

  const legendItems: { key: string; label: string; bg: string; swatch: Swatch; text?: string }[] =
    built.legend ??
    series
      .filter((s) => !built.ends?.some((e) => e.key === s.key))
      .map((s) => ({
        key: s.key,
        label: s.label,
        bg: paintOf(s).bg,
        swatch: swatchOf.get(s.key) ?? ('block' as Swatch),
      }))
  const showLegend = legend ?? ((built.legend !== null || series.length >= 2) && legendItems.length > 0)

  const active = cursor && !built.empty ? cursor : null
  const activeShape = active ? shapeOf(active) : null
  const anchor = anchorOf(activeShape, frame)
  const activeX = active && !items ? frame.xs[active.xi] : undefined
  const activeStop = active && items ? items[active.xi] : undefined
  const activeSeries = activeStop ? series.find((s) => s.key === activeStop.item.key) : undefined
  const rows = activeStop
    ? [
        ...(activeStop.item.label !== undefined
          ? [
              {
                key: 'x',
                label: built.xName,
                text: built.xText(activeStop.item.x),
                bg: '',
                swatch: null,
                active: false,
              },
            ]
          : []),
        ...(activeSeries
          ? [
              {
                key: activeSeries.key,
                label: activeSeries.label,
                text: built.valueText(activeSeries, activeStop.item),
                bg: paintOf(activeSeries).bg,
                swatch: swatchOf.get(activeSeries.key) ?? ('dot' as Swatch),
                active: false,
              },
            ]
          : []),
        ...(activeStop.item.more ?? []).map((m, i) => ({
          key: `more${i}`,
          label: m.label,
          text: m.text,
          bg: '',
          swatch: null,
          active: false,
        })),
      ]
    : active && activeX !== undefined && !items
      ? [
          ...series
            .filter((s) => built.pointAt(s.key, activeX) !== undefined)
            // a grid's cell: only the cell under the cursor
            .filter((s) => !layerOf(s.key)?.readoutOne || s.key === keyOf(active))
            .map((s, _i, all) => ({
              key: s.key,
              label: layerOf(s.key)?.readoutLabel ?? s.label,
              bg: layerOf(s.key)?.paintAt?.(s.key, activeX) ?? paintOf(s).bg,
              swatch: swatchOf.get(s.key) ?? ('block' as Swatch),
              text: built.valueText(s, built.pointAt(s.key, activeX)),
              active: active.one && s.key === keyOf(active) && all.length > 1,
            })),
          ...layers.flatMap((p) =>
            (p?.rowsAt?.(active.xi) ?? []).map((r, i) => ({
              key: `${p?.kind}-${i}`,
              label: r.label,
              text: r.text ?? built.format(r.value),
              bg: '',
              swatch: null,
              active: false,
            })),
          ),
        ]
      : []
  const ringsAtX =
    active && crosshair && activeX !== undefined
      ? layers.flatMap((p) =>
          p?.crosshair
            ? p.series
                .map((s) => p.shape?.(frame, active.xi, s.key))
                .filter((s): s is Shape => !!s && s.kind === 'point')
            : [],
        )
      : []

  return (
    <figure
      data-slot="chart"
      className={cx('@container min-w-0', className)}
      aria-busy={pending || undefined}
      data-chart=""
    >
      <figcaption className={hideTitle ? 'sr-only' : 'mb-3'}>
        <span className="block text-body font-semibold text-ink">{title}</span>
        {description && <span className="block text-small text-muted">{description}</span>}
      </figcaption>
      {live && hydrated && (
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={() => setFrozen(frozen ? null : props)}
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            {frozen ? labels.resume : labels.pause}
          </button>
        </div>
      )}
      {showLegend && !built.empty && <Legend items={legendItems} sizes={built.sizeKey ?? undefined} />}
      {!showLegend && built.sizeKey && !built.empty && <Legend items={[]} sizes={built.sizeKey} />}
      {built.axisTitle && !built.empty && <p className="mb-1 text-label text-muted">{built.axisTitle}</p>}
      {built.empty ? (
        <div className="relative">
          <svg width="100%" height={frame.height} aria-hidden="true" className="block" />
          <p className="absolute inset-0 grid place-items-center rounded-box border border-dashed border-line text-small text-muted">
            {empty ?? labels.empty}
          </p>
        </div>
      ) : (
        <div className={cx('flex', pending && 'opacity-60')}>
          {built.polar ? null : built.rowTicks ? (
            <CategoryGutter ticks={built.rowTicks} width={built.left} height={frame.height} />
          ) : horizontal ? (
            <CategoryGutter ticks={built.catTicks} width={built.left} height={frame.height} />
          ) : (
            <ValueGutter ticks={built.valTicks} width={built.left} height={frame.height} />
          )}
          <div
            ref={plotRef}
            role="application"
            aria-roledescription={labels.chart}
            aria-label={live && !frozen ? fillText(labels.live, { kind: labels.kind }) : built.summary}
            aria-describedby={built.notes.length ? `${id}-notes ${id}-keys` : `${id}-keys`}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onPointerLeave={(e) => e.pointerType !== 'touch' && !last.current?.one && setCursor(null)}
            onFocus={onFocus}
            onBlur={() => setCursor(null)}
            className={cx('relative min-w-0 flex-1 touch-pan-y rounded-sm', focusRing)}
          >
            <svg width="100%" height={frame.height} aria-hidden="true" className="block overflow-visible">
              <PlotAxes
                horizontal={horizontal}
                valTicks={built.valTicks}
                catTicks={built.catTicks}
                zero={built.zero}
                top={frame.top}
                bottom={frame.bottom}
                height={frame.height}
              />
              {frame.indexBase !== undefined && !horizontal && (
                <line
                  data-index-base=""
                  x1="0"
                  x2="100%"
                  y1={num(frame.val.map(frame.indexBase))}
                  y2={num(frame.val.map(frame.indexBase))}
                  className="stroke-line-strong"
                  strokeDasharray="4 3"
                />
              )}
              {activeShape?.kind === 'column' || (active && crosshair) ? (
                <line
                  x1={pct(at(frame.x, activeX ?? 0))}
                  x2={pct(at(frame.x, activeX ?? 0))}
                  y1={frame.top}
                  y2={frame.bottom}
                  className="stroke-muted"
                  strokeDasharray="3 3"
                />
              ) : null}
              <FrameContext.Provider value={{ frame, layers: layers.map((p) => p ?? EMPTY) }}>
                {found.map((f, i) => (
                  <LayerSlot.Provider key={f.element.key ?? i} value={i}>
                    {f.element}
                  </LayerSlot.Provider>
                ))}
              </FrameContext.Provider>
              {ringsAtX.map((s, i) =>
                s.kind === 'point' ? <Outline key={i} shape={{ ...s, r: s.r - 2 }} /> : null,
              )}
              {activeShape && activeShape.kind !== 'column' && <Outline shape={activeShape} />}
            </svg>
            {active && (activeX !== undefined || activeStop) && (
              <Readout fx={anchor.fx} y={anchor.y} heading={headingOf(active)} rows={rows} />
            )}
          </div>
          {!built.ends && !built.polar && (
            <svg width={built.right} height={frame.height} aria-hidden="true" className="block shrink-0" />
          )}
          {built.ends && (
            <svg
              width={built.right}
              height={frame.height}
              aria-hidden="true"
              className="block shrink-0 overflow-visible"
            >
              {built.ends.map((e) => (
                <g key={e.key}>
                  <line
                    x1="4"
                    x2="12"
                    y1={num(e.y)}
                    y2={num(e.y)}
                    strokeWidth="2"
                    className={stroke(e.slot)}
                  />
                  <text x="16" y={num(e.y)} dy="0.32em" fontSize={FONT} className="fill-ink">
                    {e.text}
                  </text>
                </g>
              ))}
            </svg>
          )}
        </div>
      )}
      {built.xTitle && !built.empty && (
        <p className="mt-1 text-right text-label text-muted">{built.xTitle}</p>
      )}
      {built.notes.length > 0 && (
        <p id={`${id}-notes`} hidden>
          {built.notes.map((n) => `${n}.`).join(' ')}
        </p>
      )}
      <p id={`${id}-keys`} hidden>
        {labels.keys}
      </p>
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
      {built.dropped.length > 0 && (
        <p className="mt-2 text-small text-muted">
          {fillText(labels.notIndexed, { series: built.dropped.map((s: Series) => s.label).join(', ') })}
        </p>
      )}
      {tableView}
    </figure>
  )
}

/** Item tables by the data they were written from. */
const tableRows = new WeakMap<object, ItemRows>()

const EMPTY = {
  kind: 'none',
  series: [],
  dropped: [],
  extent: null,
  zero: false,
  band: false,
  swatch: null,
}
