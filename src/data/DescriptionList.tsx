import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.js'

export type DescriptionListItem = { term: ReactNode; details: ReactNode; id?: string }

export type DescriptionListProps = Omit<ComponentProps<'dl'>, 'children'> & {
  /** The pairs, in order: each a `term`, its `details` and an optional `id`. */
  items: readonly DescriptionListItem[]
}

/**
 * Labels and their values: a plan, a billing address, an order's facts. Side by side from 640px (the
 * term a third of the width), stacked on a phone, each pair ruled by a hairline.
 */
export function DescriptionList({ items, className, ...props }: DescriptionListProps) {
  return (
    <dl data-slot="description-list" {...props} className={cn('border-t border-line', className)}>
      {items.map((item, i) => (
        <div key={item.id ?? i} className="grid gap-1 border-b border-line py-3 sm:grid-cols-3 sm:gap-6">
          {/* the page's own text: inside Prose, its links and code take Prose's look */}
          <dt data-prose-text="" className="text-small font-medium text-muted sm:pt-0.5">
            {item.term}
          </dt>
          <dd data-prose-text="" className="text-body text-ink sm:col-span-2">
            {item.details}
          </dd>
        </div>
      ))}
    </dl>
  )
}
