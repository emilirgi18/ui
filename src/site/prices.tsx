import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'

/** Plain strings, so a server page can pass them: the hidden words that say which price is which. */
export type PriceLabels = { was?: string; now?: string }

export type PriceProps = {
  /** The price as the app formats it: "€24.00", "from €9", "Free". Shown exactly as given. */
  price: ReactNode
  /** The price before a reduction, struck through and read out as "Was €30.00". */
  was?: ReactNode
  /** `lead` for a product's own page; `body` in a card or a line. */
  size?: 'body' | 'lead'
  /** How the two prices are read out, for another language: 'was' and 'now'. */
  labels?: PriceLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * A price, and the old one struck through after it when reduced. A strike is not read out, so hidden
 * words say "Was €30.00, now €24.00": the old price comes first in the page and is drawn second.
 * The package never parses or adds a price. Server-safe.
 */
export function Price({ price, was, size = 'body', labels, className }: PriceProps) {
  const l = { was: 'Was', now: 'now', ...labels }
  return (
    <p
      data-slot="price"
      className={cn(
        'flex flex-wrap items-baseline gap-x-2 text-ink tabular-nums',
        size === 'lead' ? 'text-h3 tracking-display' : 'text-body font-medium',
        className,
      )}
    >
      {was != null ? (
        <s
          data-slot="price-was"
          className={cn('order-2 font-normal text-muted', size === 'lead' ? 'text-lead' : 'text-small')}
        >
          <span className="sr-only">{l.was} </span>
          {was}
        </s>
      ) : null}
      <span data-slot="price-now" className="order-1">
        {was != null ? <span className="sr-only">, {l.now} </span> : null}
        {price}
      </span>
    </p>
  )
}
