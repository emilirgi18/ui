import type { ReactNode } from 'react'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type FAQItem = {
  /** The question's anchor: a link to `#refunds` lands on it. */
  id: string
  question: ReactNode
  answer: ReactNode
}

export type FAQProps = {
  /** The questions and their answers, in order. */
  items: FAQItem[]
  /**
   * `rows`: each question beside its answer from 1024px. `columns`: each question above its answer,
   * the items two across from 1024px.
   */
  layout?: 'rows' | 'columns'
  /**
   * A box beside the questions from 1024px (a way to ask: a line and a button), staying in view while
   * they scroll; after them below.
   */
  aside?: ReactNode
  /** The items' heading level: 3 under the section's h2, 2 straight under the page's h1. */
  titleLevel?: 2 | 3 | 4
  /** Classes for its root, merged with its own. */
  className?: string
}

// the header's room on a jump comes from the root's scroll-padding-top (site.css); a question adds a
// little air, as in Prose
const ITEM_SCROLL = 'scroll-mt-2'

/**
 * Questions with every answer showing (people scan and search the page), ruled by hairlines: each
 * question beside its answer, or the items two across. No accordion: Disclosure is there for folding
 * elsewhere. No structured data, which needs an inline script. Server-safe.
 */
export function FAQ({ items, layout = 'rows', aside, titleLevel = 3, className }: FAQProps) {
  const columns = layout === 'columns'
  const list = (
    <div
      data-slot="faq"
      data-layout={layout}
      className={cn(
        columns ? 'border-b border-line lg:grid lg:grid-cols-2 lg:gap-x-(--gutter)' : 'border-t border-line',
        aside ? 'lg:col-span-8' : className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.id}
          id={item.id}
          data-slot="faq-item"
          className={cn(
            ITEM_SCROLL,
            columns
              ? 'flex flex-col gap-3 border-t border-line py-6'
              : cn(
                  'grid gap-3 border-b border-line py-6 lg:gap-x-(--gutter)',
                  aside ? 'lg:grid-cols-8' : 'lg:grid-cols-12',
                ),
          )}
        >
          <Heading
            level={titleLevel}
            size="card"
            className={columns ? undefined : aside ? 'lg:col-span-3' : 'lg:col-span-4'}
          >
            {item.question}
          </Heading>
          <div
            data-prose-text=""
            className={cn(
              'flex flex-col gap-3 text-body text-ink',
              !columns && (aside ? 'lg:col-span-5 lg:col-start-4' : 'lg:col-span-7 lg:col-start-6'),
            )}
          >
            {item.answer}
          </div>
        </div>
      ))}
    </div>
  )
  if (!aside) return list
  return (
    <div data-slot="faq-frame" className={cn('grid gap-10 lg:grid-cols-12 lg:gap-x-(--gutter)', className)}>
      {list}
      <div
        data-slot="faq-aside"
        className="lg:sticky lg:top-[calc(var(--nav,72px)+var(--announce,0px)+1.5rem)] lg:col-span-3 lg:col-start-10 lg:self-start"
      >
        {aside}
      </div>
    </div>
  )
}
