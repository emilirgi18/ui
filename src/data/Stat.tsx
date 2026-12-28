import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from '../lib/icons.js'

export type StatChange = {
  /** The change as text, with its sign: "+12%", "−€400". Screen readers read this. */
  value: ReactNode
  /** Which way the number moved. */
  direction: 'up' | 'down' | 'flat'
  /** Whether that is good news; separate from the direction, since a cost going down is good. */
  tone?: 'good' | 'bad' | 'neutral'
}

export type StatProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** What the figure counts ("Revenue"). */
  label: ReactNode
  /** The figure, formatted by the page: "€48,210", "1,204". */
  value: ReactNode
  /** How it moved: the change as text, its direction and whether that is good. */
  change?: StatChange
  /** What the change compares with: "vs last month". */
  period?: ReactNode
}

const TONE = { good: 'text-success', bad: 'text-danger', neutral: 'text-muted' } as const
const ARROW = { up: ArrowUpIcon, down: ArrowDownIcon, flat: MinusIcon } as const

/**
 * A figure with its label and how it changed. No charts. Server-safe. A few in a Grid make a row of
 * figures, on a dashboard or a site.
 */
export function Stat({ label, value, change, period, className, ...props }: StatProps) {
  const Arrow = change ? ARROW[change.direction] : null
  return (
    <div data-slot="stat" className={cn('flex min-w-0 flex-col gap-1', className)} {...props}>
      <p className="text-small font-medium text-muted">{label}</p>
      <p className="text-h3 font-semibold tracking-tight text-ink tabular-nums">{value}</p>
      {change || period ? (
        <p className="flex flex-wrap items-center gap-x-1.5 text-small">
          {change && Arrow ? (
            <span
              data-slot="stat-change"
              data-direction={change.direction}
              data-tone={change.tone ?? 'neutral'}
              className={cn(
                'inline-flex items-center gap-0.5 font-medium tabular-nums',
                TONE[change.tone ?? 'neutral'],
              )}
            >
              <Arrow className="size-3.5" />
              {change.value}
            </span>
          ) : null}
          {period ? <span className="text-muted">{period}</span> : null}
        </p>
      ) : null}
    </div>
  )
}
