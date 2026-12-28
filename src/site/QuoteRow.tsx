import { cardClasses } from '../data/Card.js'
import { cn } from '../lib/cn.js'
import { QuoteCaption, QuoteWords, quoteSource, type QuoteProps } from './Quote.js'

export type QuoteRowItem = Pick<QuoteProps, 'text' | 'name' | 'role' | 'photo' | 'logo' | 'cite'> & {
  id: string
}

export type QuoteRowProps = {
  /** Two or three quotes from real customers, with their permission: never a wall. */
  items: readonly [QuoteRowItem, QuoteRowItem] | readonly [QuoteRowItem, QuoteRowItem, QuoteRowItem]
  /** Classes for the list, merged with its own. */
  className?: string
}

/**
 * Two or three customers' words as cards in a row (stacked under 1024px; two side by side from
 * 640px), each with the person's name and role and their portrait or company logo. No stars, no
 * rotation, no carousel. Server-safe.
 */
export function QuoteRow({ items, className }: QuoteRowProps) {
  return (
    <ul
      data-slot="quote-row"
      className={cn(
        'grid gap-(--card-gap)',
        items.length === 2 ? 'sm:grid-cols-2' : 'lg:grid-cols-3',
        className,
      )}
    >
      {items.map((item) => {
        const source = quoteSource(item.cite)
        return (
          <li key={item.id} className="flex">
            <figure
              data-slot="quote-card"
              className={cn(cardClasses('outline', 'lg'), 'flex w-full flex-col justify-between gap-8')}
            >
              <blockquote cite={source}>
                <p className="text-lead text-ink text-pretty">
                  <QuoteWords text={item.text} />
                </p>
              </blockquote>
              <QuoteCaption
                name={item.name}
                role={item.role}
                photo={item.photo}
                logo={item.logo}
                source={source}
              />
            </figure>
          </li>
        )
      })}
    </ul>
  )
}
