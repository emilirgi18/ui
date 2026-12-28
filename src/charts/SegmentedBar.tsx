import { fill as fillText } from '../lib/fill.js'
import { cx, bg, fill, onFill } from './colors.js'
import { numberFormatter } from './core/format.js'
import { num, pct } from './core/paths.js'
import { read } from './core/rows.js'
import { textWidth } from './core/text.js'
import type { Accessor, NumberFormat } from './core/types.js'

export interface SegmentedBarLabels {
  other: string
  /** The bar's accessible name: `{label}` and the parts. */
  summary: string
  /** One part in the name and its tooltip. */
  part: string
}

export interface SegmentedBarProps<R> {
  /** One row a part. */
  data: readonly R[]
  /** The part's name. */
  name: Accessor<R>
  /** The part's amount; parts at zero or below draw nothing. */
  value: Accessor<R>
  /** What the whole is ("Spend by channel"): the start of its accessible name. */
  label: string
  /** `thin` (8px, no text: a table row or a list) or `tall` (28px, shares inside, a legend). */
  size?: 'thin' | 'tall'
  /** What a tall bar prints in its parts: the share (default) or the amount. */
  show?: 'share' | 'value'
  /** How amounts are written: `Intl.NumberFormat` options or a function. */
  format?: NumberFormat
  /** Sets how numbers and shares are written. Default 'en-GB'. */
  locale?: string
  /** Parts shown before the rest fold into "Other". Default 6. */
  maxParts?: number
  /** Colour slots by part name, so a part keeps its colour across bars. */
  colors?: Record<string, number>
  /** The names under the bar. Default: on a tall bar. */
  legend?: boolean
  /** Its words, for another language: "Other", the bar's accessible name and each part's. */
  labels?: Partial<SegmentedBarLabels>
  /** Classes for its root, merged with its own. */
  className?: string
}

const DEFAULTS: SegmentedBarLabels = {
  other: 'Other',
  summary: '{label}: {parts}',
  part: '{name} {value} ({share})',
}

/** Below this width a tall bar's printed shares hide (they would not fit); the legend gives them. */
const MIN = 280

/**
 * One whole split into its parts: largest first, up to 6 and "Other". Thin for a row, tall with
 * shares inside and a legend. Its accessible name and each part's tooltip give every part's name,
 * amount and share. Works in a Server Component.
 */
export function SegmentedBar<R>({
  data,
  name,
  value,
  label,
  size = 'thin',
  show = 'share',
  format,
  locale = 'en-GB',
  maxParts = 6,
  colors,
  legend,
  labels,
  className,
}: SegmentedBarProps<R>) {
  const words = { ...DEFAULTS, ...labels }
  const raw = data
    .map((row, i) => ({ name: String(read(row, name, i) ?? ''), value: Number(read(row, value, i)) }))
    .filter((p) => Number.isFinite(p.value) && p.value > 0)
    .sort((a, b) => b.value - a.value)
  const kept = raw.length > maxParts ? raw.slice(0, maxParts - 1) : raw
  const rest = raw.slice(kept.length).reduce((a, p) => a + p.value, 0)
  const parts = rest > 0 ? [...kept, { name: words.other, value: rest, other: true as const }] : kept
  const total = parts.reduce((a, p) => a + p.value, 0)
  const amount = numberFormatter(locale, format)
  const share = numberFormatter(locale, { style: 'percent', maximumFractionDigits: 0 })
  const used = new Set(Object.values(colors ?? {}))
  let next = 1
  const slotOf = (p: { name: string; other?: true }) => {
    if (p.other) return 0
    const wanted = colors?.[p.name]
    if (wanted !== undefined) return wanted
    while (used.has(next) && next < 8) next++
    used.add(next)
    return next++
  }
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((a, q) => a + (total ? q.value / total : 0), 0))
  const drawn = parts.map((p, i) => {
    const f = total ? p.value / total : 0
    const start = starts[i] ?? 0
    const part = {
      ...p,
      slot: slotOf(p),
      start,
      f,
      words: fillText(words.part, { name: p.name, value: amount(p.value), share: share(f) }),
    }
    return part
  })
  const tall = size === 'tall'
  const height = tall ? 28 : 8
  const r = 4
  const showLegend = legend ?? tall
  const printed = (p: (typeof drawn)[number]) =>
    tall && textWidth(show === 'share' ? share(p.f) : amount(p.value), 12) + 12 <= p.f * MIN - 2
  const summary = fillText(words.summary, { label, parts: drawn.map((p) => p.words).join(', ') })

  return (
    <div data-slot="segmented-bar" className={cx('@container min-w-0', className)} data-segmented-bar="">
      <svg role="img" aria-label={summary} width="100%" height={height} className="block overflow-visible">
        {drawn.map((p, i) => {
          const first = i === 0
          const last = i === drawn.length - 1
          return (
            <g key={p.name} className={fill(p.slot)}>
              <title>{p.words}</title>
              <rect
                x={pct(p.start)}
                y="0"
                width={pct(p.f)}
                height={height}
                rx={tall || first || last ? r : 0}
              />
              {/* a thin bar is rounded at its two ends only: square off the inner corners */}
              {!tall && first && !last && (
                <svg x={pct(p.start + p.f)} overflow="visible">
                  <rect x={-r} y="0" width={r} height={height} />
                </svg>
              )}
              {!tall && last && !first && (
                <svg x={pct(p.start)} overflow="visible">
                  <rect x="0" y="0" width={r} height={height} />
                </svg>
              )}
              {printed(p) && (
                <svg x={pct(p.start)} overflow="visible">
                  <text
                    x="6"
                    y={num(height / 2)}
                    dy="0.35em"
                    fontSize="12"
                    className={cx(onFill(p.slot), 'font-medium tabular-nums @max-[280px]:hidden')}
                    suppressHydrationWarning
                  >
                    {show === 'share' ? share(p.f) : amount(p.value)}
                  </text>
                </svg>
              )}
            </g>
          )
        })}
        {/* 2px surface gaps between parts */}
        {drawn.slice(1).map((p) => (
          <svg key={p.name} x={pct(p.start)} overflow="visible">
            <rect x="-1" y="0" width="2" height={height} className="fill-surface" />
          </svg>
        ))}
      </svg>
      {showLegend && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-small text-ink">
          {drawn.map((p) => (
            <li key={p.name} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cx('size-2.5 shrink-0 rounded-[2px] forced-color-adjust-none', bg(p.slot))}
              />
              <span>{p.name}</span>
              <span
                className={cx('text-muted tabular-nums', printed(p) && '@min-[280px]:hidden')}
                suppressHydrationWarning
              >
                {show === 'share' ? share(p.f) : amount(p.value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
