import type { ReactNode } from 'react'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type FeatureRow = {
  id: string
  title: ReactNode
  text?: ReactNode
  /** The row's picture: a Photo, an AppFrame, a VideoFrame. It fills a 3:2 box from 1024px. */
  visual: ReactNode
  /** One link under the words: a TextLink or a ButtonLink. */
  action?: ReactNode
}

export type FeatureRowsProps = {
  /** Two or three rows: three fit a two-screen Section at 1440×900. */
  items: FeatureRow[]
  /** What the first row shows on the left; the sides then switch every row. */
  start?: 'visual' | 'text'
  /** The items' heading level: 3 under the section's h2, 2 straight under the page's h1. */
  titleLevel?: 2 | 3 | 4
  /** Classes for the list, merged with its own. */
  className?: string
}

/**
 * Rows of a picture beside a few words, the picture switching sides each row, from 1024px; below,
 * every row stacks with its words first. For more than three features use FeatureGrid. Server-safe.
 */
export function FeatureRows({ items, start = 'visual', titleLevel = 3, className }: FeatureRowsProps) {
  return (
    <ul data-slot="feature-rows" className={cn('flex flex-col gap-16 lg:gap-20', className)}>
      {items.map((row, index) => {
        const visualFirst = (index % 2 === 0) === (start === 'visual')
        return (
          <li
            key={row.id}
            data-slot="feature-row"
            data-visual-side={visualFirst ? 'start' : 'end'}
            className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-(--gutter)"
          >
            <div
              className={cn(
                'flex flex-col gap-4 lg:row-start-1 lg:col-span-5',
                visualFirst ? 'lg:col-start-8' : 'lg:col-start-1',
              )}
            >
              <Heading level={titleLevel} size="h3">
                {row.title}
              </Heading>
              {row.text ? <p className="max-w-[48ch] text-lead text-muted">{row.text}</p> : null}
              {row.action ? <div className="mt-2 flex">{row.action}</div> : null}
            </div>
            <div
              data-slot="feature-row-visual"
              className={cn(
                'overflow-hidden rounded-panel lg:row-start-1 lg:col-span-6 lg:aspect-[3/2] lg:*:size-full',
                visualFirst ? 'lg:col-start-1' : 'lg:col-start-7',
              )}
            >
              {row.visual}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
