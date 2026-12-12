import type { ReactNode } from 'react'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type StepItem = { id: string; title: ReactNode; text?: ReactNode; visual?: ReactNode }

export type StepsProps = {
  /** Three or four steps, in order. */
  items: StepItem[]
  titleLevel?: 3 | 4
  className?: string
}

const ACROSS = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' } as const

/**
 * How it works, in order: each step's number set large, a title, a line, and an optional picture.
 * Across from 1024px; stacked below, the number on the left. For dated entries use TimelineList.
 * Server-safe.
 */
export function Steps({ items, titleLevel = 3, className }: StepsProps) {
  const across = ACROSS[Math.min(Math.max(items.length, 2), 4) as 2 | 3 | 4]
  return (
    <ol data-slot="steps" className={cn('grid gap-x-(--gutter) gap-y-10', across, className)}>
      {items.map((step, index) => (
        <li
          key={step.id}
          data-slot="step"
          className="grid grid-cols-[3.5rem_minmax(0,1fr)] content-start gap-x-4 gap-y-3 lg:grid-cols-1 lg:gap-y-5"
        >
          <span
            aria-hidden="true"
            className="row-span-3 text-h2 leading-none tracking-display text-muted tabular-nums lg:row-span-1"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <Heading level={titleLevel} size="card" className="lg:border-t lg:border-line lg:pt-5">
            {step.title}
          </Heading>
          {step.text ? <p className="text-body text-muted">{step.text}</p> : null}
          {step.visual ? (
            <div className="col-start-2 overflow-hidden rounded-control lg:col-start-1">{step.visual}</div>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
