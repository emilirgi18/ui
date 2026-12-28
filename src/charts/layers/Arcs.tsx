'use client'
import { fill as fillText } from '../../lib/fill.js'
import { BG, FILL, ON } from '../colors.js'
import { numberFormatter } from '../core/format.js'
import { arcPath, num } from '../core/paths.js'
import { assignSlots, seriesFrom } from '../core/rows.js'
import { textWidth } from '../core/text.js'
import type { Accessor, NumberFormat, Point, Series, XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import type { Frame, LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'

export interface ArcsProps<R> {
  /** Each part's size; parts are the rows, named by the chart's `x`. */
  y: Accessor<R>
  /** The value's name in the readout and table ("Votes"). */
  label?: string
  /**
    How the values are written in the readout and the table: `Intl.NumberFormat` options or a function. The
    chart's `format` without it.
  */
  format?: NumberFormat
  /** The hole as a share of the radius: 0 for a pie, about 0.6 for a donut. */
  inner?: number
  /** Parts named before the rest fold into "Other" (default 6). */
  maxParts?: number
  /** Show the parts' sum in a donut's middle. */
  total?: boolean
  /** The word under the total (default "Total"). */
  totalLabel?: string
}

interface Part {
  x: XValue
  name: string
  value: number
  share: number
  slot: number
  a0: number
  a1: number
  text: string
}

interface Extra {
  parts: Part[]
  inner: number
  total: number | null
  totalText: string
  totalLabel: string
}

const LABEL = 12
const GAP = 15

// a pie or donut is a fixed square: its radius follows the height only
const geometry = (frame: Frame, inner: number) => {
  const cy = frame.height / 2
  const r1 = Math.max(40, frame.height / 2 - 16)
  return { cy, r1, r0: r1 * Math.max(0, Math.min(0.85, inner)) }
}

type Placed =
  { inside: true; x: number; y: number } | { inside: false; side: 1 | -1; y: number; ex: number; ey: number }

/** Where each part's share goes: on the slice, beside it with a leader line, or (null) to the legend. */
function place(frame: Frame, extra: Extra): (Placed | null)[] {
  const { cy, r0, r1 } = geometry(frame, extra.inner)
  const out: (Placed | null)[] = extra.parts.map((p) => {
    const span = p.a1 - p.a0
    const mid = (p.a0 + p.a1) / 2
    const rl = r0 > 0 ? (r0 + r1) / 2 : r1 * 0.62
    const reach = Math.hypot(textWidth(p.text, LABEL) / 2, 7) + 2
    const room = Math.min(span >= Math.PI ? Infinity : rl * Math.sin(span / 2), r1 - rl, rl - r0)
    if (room >= reach) return { inside: true, x: Math.sin(mid) * rl, y: -Math.cos(mid) * rl }
    const side = Math.sin(mid) >= 0 ? 1 : -1
    // beside the pie only when the label fits in the width (narrow before the page measures itself)
    if (r1 + 20 + textWidth(p.text, LABEL) + 4 > frame.markWidth / 2) return null
    const ey = -Math.cos(mid) * (r1 + 10)
    return { inside: false, side, y: ey, ex: Math.sin(mid) * (r1 + 10), ey }
  })
  // labels on one side keep 15px apart inside the plot; the smallest parts give way to the legend
  for (const side of [1, -1] as const) {
    for (;;) {
      const at = out
        .map((o, i) => [o, i] as const)
        .filter(
          (e): e is readonly [Extract<Placed, { inside: false }>, number] =>
            !!e[0] && !e[0].inside && e[0].side === side,
        )
        .sort((a, b) => a[0].ey - b[0].ey)
      if (!at.length) break
      const ys = at.map(([o]) => o.ey)
      for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i] as number, (ys[i - 1] as number) + GAP)
      const low = frame.height / 2 - 8
      if ((ys[ys.length - 1] as number) > low) ys[ys.length - 1] = low
      for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i] as number, (ys[i + 1] as number) - GAP)
      if ((ys[0] as number) >= -cy + 8) {
        at.forEach(([o], i) => (o.y = ys[i] as number))
        break
      }
      const smallest = at.reduce((a, b) =>
        (extra.parts[b[1]]?.value ?? 0) < (extra.parts[a[1]]?.value ?? 0) ? b : a,
      )
      out[smallest[1]] = null
    }
  }
  return out
}

function prepareArcs(props: ArcsProps<unknown>, input: LayerInput): Prepared {
  const labels = input.labels
  const found = seriesFrom({
    data: input.data,
    x: input.x,
    xKind: 'band',
    timeZone: input.timeZone,
    y: [{ key: 'value', y: props.y, label: props.label ?? labels.value, format: props.format }],
    aggregate: 'sum',
  })[0]
  const all = found?.points ?? []
  const positive = all.filter((p) => p.value !== null && p.value > 0)
  const rest = all.filter((p) => !(p.value !== null && p.value > 0))
  const max = Math.max(1, Math.round(props.maxParts ?? 6))
  // fold only when two or more parts would go into "Other"
  const sorted = [...positive].sort((a, b) => (b.value as number) - (a.value as number))
  const named = sorted.length > max + 1 ? sorted.slice(0, max) : sorted
  const folded = sorted.length > max + 1 ? sorted.slice(max) : []
  const total = positive.reduce((s, p) => s + (p.value as number), 0)

  const slotOf = new Map(
    assignSlots(
      positive
        .filter((p) => named.includes(p))
        .map((p) => ({ key: String(p.x), label: String(p.x), slot: 1, points: [] })),
      input.colors,
      input.highlight,
    ).map((s) => [s.key, s.slot]),
  )
  const pct0 = numberFormatter(input.locale, { style: 'percent', maximumFractionDigits: 0 })
  const pct1 = numberFormatter(input.locale, { style: 'percent', maximumFractionDigits: 1 })
  const shareText = (v: number) => (v < 0.095 ? pct1(v) : pct0(v))

  const parts: Part[] = []
  let angle = 0
  const push = (x: XValue, name: string, value: number, slot: number) => {
    const share = total > 0 ? value / total : 0
    parts.push({
      x,
      name,
      value,
      share,
      slot,
      a0: angle,
      a1: angle + share * Math.PI * 2,
      text: shareText(share),
    })
    angle += share * Math.PI * 2
  }
  for (const p of named) push(p.x, String(p.x), p.value as number, slotOf.get(String(p.x)) ?? 0)
  const otherValue = folded.reduce((s, p) => s + (p.value as number), 0)
  if (folded.length) push(labels.other, labels.other, otherValue, 0)

  const points: Point[] = [
    ...parts.map((p) => ({
      x: p.x,
      y: p.share,
      value: p.value,
      row: named.find((n) => n.x === p.x)?.row ?? folded[0]?.row ?? 0,
    })),
    ...rest.map((p) => ({ ...p, y: null })),
  ]
  const series: Series = {
    key: 'value',
    label: props.label ?? labels.value,
    slot: 0,
    points,
    format: props.format,
    yFormat: shareText,
    paint: { fill: FILL[0], bg: BG[0] },
  }
  const format = numberFormatter(input.locale, props.format ?? input.format)
  const extra: Extra = {
    parts,
    inner: props.inner ?? 0,
    total: props.total ? total : null,
    totalText: format(total),
    totalLabel: props.totalLabel ?? labels.total,
  }
  const partAt = (frame: Frame, xi: number) => {
    const x = frame.xs[xi]
    return parts.find((p) => p.x === x)
  }
  return {
    kind: 'arcs',
    series: [series],
    dropped: [],
    extent: null,
    zero: false,
    band: true,
    polar: true,
    swatch: null,
    extra,
    paintAt: (_key, x) => {
      const part = parts.find((p) => p.x === x)
      return part ? BG[part.slot] : undefined
    },
    legend: (frame) => {
      const where = place(frame, extra)
      return parts.map((p, i) => ({
        key: String(p.x),
        label: p.name,
        bg: BG[p.slot] as string,
        swatch: 'block' as const,
        text: where[i] ? undefined : p.text,
      }))
    },
    summary: () =>
      fillText(labels.parts, {
        kind: labels.kind,
        parts: parts.map((p) => `${p.name} ${p.text}`).join(', '),
      }),
    notes: () => [
      ...(folded.length
        ? [
            fillText(labels.noteLine, {
              name: labels.other,
              value: folded.map((p) => String(p.x)).join(', '),
            }),
          ]
        : []),
      ...(props.total ? [fillText(labels.noteLine, { name: extra.totalLabel, value: extra.totalText })] : []),
    ],
    shape: (frame, xi) => {
      const p = partAt(frame, xi)
      if (!p || p.a1 <= p.a0) return null
      const { cy, r0, r1 } = geometry(frame, extra.inner)
      const mid = (p.a0 + p.a1) / 2
      return {
        kind: 'arc',
        d: arcPath(p.a0, p.a1, Math.max(0, r0 - 3), r1 + 3),
        cy,
        fx: 0.5 + (Math.sin(mid) * r1 * 0.8) / frame.plotWidth,
        y: cy - Math.cos(mid) * r1 * 0.8,
      }
    },
    hit: (frame, fx, py) => {
      const { cy, r0, r1 } = geometry(frame, extra.inner)
      const dx = (fx - 0.5) * frame.plotWidth
      const dy = py - cy
      const r = Math.hypot(dx, dy)
      if (r > r1 + 6 || r < r0 - 4) return null
      let a = Math.atan2(dx, -dy)
      if (a < 0) a += Math.PI * 2
      const p = parts.find((q) => a >= q.a0 && a < q.a1) ?? parts[parts.length - 1]
      return p ? { xi: frame.xIndex(p.x), key: 'value' } : null
    },
  }
}

/** Parts of a whole as slices, largest first clockwise from 12 o'clock, each labelled with its share. */
export function Arcs<R>(_props: ArcsProps<R>) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const extra = layer.extra as Extra
  const { cy, r0, r1 } = geometry(frame, extra.inner)
  const where = place(frame, extra)
  const totalSize =
    textWidth(extra.totalText, 22) <= r0 * 2 - 16
      ? 22
      : textWidth(extra.totalText, 16) <= r0 * 2 - 12
        ? 16
        : 0
  return (
    <g data-layer="arcs">
      <svg x="50%" y={num(cy)} overflow="visible">
        {extra.parts.map((p) =>
          p.a1 > p.a0 ? (
            <path
              key={String(p.x)}
              d={arcPath(p.a0, p.a1, r0, r1)}
              strokeWidth="2"
              strokeLinejoin="round"
              className={`${FILL[p.slot]} stroke-surface`}
            />
          ) : null,
        )}
        {extra.parts.map((p, i) => {
          const w = where[i]
          if (!w) return null
          if (w.inside)
            return (
              <text
                key={String(p.x)}
                x={num(w.x)}
                y={num(w.y)}
                dy="0.35em"
                textAnchor="middle"
                fontSize={LABEL}
                fontWeight="600"
                className={ON[p.slot]}
                suppressHydrationWarning
              >
                {p.text}
              </text>
            )
          const mid = (p.a0 + p.a1) / 2
          const end = w.side * (r1 + 16)
          return (
            <g key={String(p.x)}>
              <polyline
                points={`${num(Math.sin(mid) * (r1 + 2))},${num(-Math.cos(mid) * (r1 + 2))} ${num(w.ex)},${num(w.ey)} ${num(end)},${num(w.y)}`}
                strokeWidth="1"
                className="fill-none stroke-line-strong"
              />
              <text
                x={num(end + w.side * 4)}
                y={num(w.y)}
                dy="0.35em"
                textAnchor={w.side > 0 ? 'start' : 'end'}
                fontSize={LABEL}
                className="fill-ink"
                suppressHydrationWarning
              >
                {p.text}
              </text>
            </g>
          )
        })}
        {extra.total !== null && totalSize > 0 && (
          <g>
            <text
              y="-4"
              textAnchor="middle"
              fontSize={totalSize}
              fontWeight="600"
              className="fill-ink"
              suppressHydrationWarning
            >
              {extra.totalText}
            </text>
            <text y="14" textAnchor="middle" fontSize={LABEL} className="fill-muted">
              {extra.totalLabel}
            </text>
          </g>
        )}
      </svg>
    </g>
  )
}

Arcs.chartLayer = { kind: 'arcs', prepare: prepareArcs } satisfies LayerDescriptor<ArcsProps<unknown>>
