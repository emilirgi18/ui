'use client'
import { fill as fillText } from '../../lib/fill.js'
import { num, pct } from '../core/paths.js'
import { toX } from '../core/rows.js'
import type { XValue } from '../core/types.js'
import { useLayer } from '../frame/context.js'
import { at } from '../frame/layout.js'
import type { LayerDescriptor, LayerInput, Prepared } from '../frame/types.js'

export interface ReferenceLineProps {
  /** A value: a line across the plot (a target, a limit, an average). */
  y?: number
  /** An x value: a line from top to bottom (a launch, a change). */
  x?: unknown
  /** Its name, drawn beside it and read to screen readers with its value. */
  label?: string
}

interface Extra {
  y: number | null
  x: XValue | null
  label: string | undefined
}

function prepareReference(props: ReferenceLineProps, input: LayerInput): Prepared {
  const y = typeof props.y === 'number' && Number.isFinite(props.y) ? props.y : null
  const x = props.x === undefined ? null : toX(props.x, input.xKind, input.timeZone)
  const name = props.label ?? input.labels.reference
  const extra: Extra = { y, x, label: props.label }
  return {
    kind: 'reference',
    series: [],
    dropped: [],
    extent: y === null ? null : [y, y],
    zero: false,
    band: false,
    swatch: null,
    extra,
    notes: (words) =>
      [
        y === null ? null : fillText(input.labels.noteLine, { name, value: words.y(y) }),
        x === null ? null : fillText(input.labels.noteLine, { name, value: words.x(x) }),
      ].filter((t): t is string => t !== null),
  }
}

const LINE = 'stroke-ink'
const TEXT = 'fill-ink stroke-surface'

/** A dashed line at a value or an x, with its name beside it. Draw it last, over the marks. */
export function ReferenceLine(_props: ReferenceLineProps) {
  const ctx = useLayer()
  if (!ctx) return null
  const { frame, layer } = ctx
  const { y, x, label } = layer.extra as Extra
  const horizontal = frame.orientation === 'horizontal'
  const text = (props: { x: string | number; y: number; anchor: 'start' | 'end' }) =>
    label ? (
      <text
        x={props.x}
        y={num(props.y)}
        textAnchor={props.anchor}
        fontSize="12"
        strokeWidth="3"
        paintOrder="stroke"
        className={TEXT}
      >
        {label}
      </text>
    ) : null
  const across = (py: number) => (
    <>
      <line x1="0" x2="100%" y1={num(py)} y2={num(py)} strokeDasharray="4 3" className={LINE} />
      {text({ x: '100%', y: py - 5, anchor: 'end' })}
    </>
  )
  const down = (fx: number) => (
    <>
      <line
        x1={pct(fx)}
        x2={pct(fx)}
        y1={frame.top}
        y2={frame.bottom}
        strokeDasharray="4 3"
        className={LINE}
      />
      <svg x={pct(fx)} overflow="visible">
        {text({ x: fx > 0.8 ? -4 : 4, y: frame.top + 10, anchor: fx > 0.8 ? 'end' : 'start' })}
      </svg>
    </>
  )
  return (
    <g data-layer="reference">
      {y !== null && (horizontal ? down(frame.val.map(y)) : across(frame.val.map(y)))}
      {x !== null && (horizontal ? across(at(frame.cat, x)) : down(at(frame.x, x)))}
    </g>
  )
}

ReferenceLine.chartLayer = {
  kind: 'reference',
  prepare: prepareReference,
} satisfies LayerDescriptor<ReferenceLineProps>
