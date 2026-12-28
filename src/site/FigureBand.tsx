import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'

export type FigureItem = {
  id: string
  /** The figure itself: '4,800', '5 days', '98%'. */
  value: ReactNode
  /** What it counts, in a few words: 'boards cut since 2019'. */
  label: ReactNode
}

export type FigureBandProps = {
  /** Three or four real figures, each one you can source. */
  items: FigureItem[]
  /** Classes for the `<dl>`, merged with its own. */
  className?: string
}

const ACROSS = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' } as const

/**
 * Three or four figures set large with what they count, on the page's columns between hairlines; two
 * across on phones. A description list: each label is the term, its figure the detail, shown first.
 * Every figure must be real and sourced: never a round number made up for the page. Server-safe.
 */
export function FigureBand({ items, className }: FigureBandProps) {
  const across = ACROSS[Math.min(Math.max(items.length, 2), 4) as 2 | 3 | 4]
  return (
    <dl
      data-slot="figure-band"
      className={cn('grid grid-cols-2 gap-x-(--gutter) border-y border-line', across, className)}
    >
      {items.map((item, index) => (
        <div
          key={item.id}
          data-slot="figure"
          className={cn(
            'relative flex flex-col-reverse justify-end gap-2 py-8 lg:py-10',
            // a hairline between rows on phones and between columns from 1024px, in the gap's middle
            index >= 2 && 'max-lg:border-t max-lg:border-line',
            index > 0 &&
              'lg:before:absolute lg:before:inset-y-10 lg:before:left-[calc(var(--gutter)/-2)] lg:before:w-px lg:before:bg-line',
          )}
        >
          <dt className="text-body text-muted">{item.label}</dt>
          <dd className="text-h1 leading-none tracking-display-xl text-ink tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
