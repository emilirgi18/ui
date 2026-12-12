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
  items: FAQItem[]
  titleLevel?: 3 | 4
  className?: string
}

/**
 * Questions with every answer showing (people scan and search the page), side by side from 1024px,
 * stacked below, ruled by hairlines. No accordion: Disclosure is there for folding elsewhere. No
 * structured data, which needs an inline script. Server-safe.
 */
export function FAQ({ items, titleLevel = 3, className }: FAQProps) {
  return (
    <div data-slot="faq" className={cn('border-t border-line', className)}>
      {items.map((item) => (
        <div
          key={item.id}
          id={item.id}
          data-slot="faq-item"
          className="grid scroll-mt-[calc(var(--nav,72px)+1.5rem)] gap-3 border-b border-line py-6 lg:grid-cols-12 lg:gap-x-(--gutter)"
        >
          <Heading level={titleLevel} size="card" className="lg:col-span-4">
            {item.question}
          </Heading>
          <div className="flex flex-col gap-3 text-body text-ink lg:col-span-7 lg:col-start-6">
            {item.answer}
          </div>
        </div>
      ))}
    </div>
  )
}
