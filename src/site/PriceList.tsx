import type { ReactNode } from 'react'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

/** A mark for dishes or services: `{ id: 'vg', short: 'VG', label: 'Vegan' }`. */
export type PriceListMark = { id: string; short: string; label: string }

export type PriceListItem = {
  name: ReactNode
  /** The app's formatted price: "€6.50", "from €40". Shown exactly as given. */
  price: ReactNode
  description?: ReactNode
  /** A short note under it: "45 min", "250 ml". */
  note?: ReactNode
  /** Ids from `marks`. */
  marks?: string[]
}

export type PriceListSection = {
  id: string
  title: ReactNode
  /** Under the title: "Served until 11:30". */
  note?: ReactNode
  items: PriceListItem[]
}

export type PriceListProps = {
  /** The menu's or price list's sections, in order: each a title and its items with prices. */
  sections: PriceListSection[]
  /** The marks the items use; listed as a key under the sections. */
  marks?: PriceListMark[]
  /** The sections' outline level: 2 right under the page's h1, 3 under a section's h2. */
  titleLevel?: 2 | 3 | 4
  /** The key's heading, for another language. */
  labels?: { key?: string }
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * A café's menu or a salon's price list: sections, each a list of names and prices, with a
 * description, a note and marks such as vegan or gluten-free. A mark shows its short letters and is
 * read as its full name; the key under the list spells each one out. Two columns of sections from
 * 1024px. Server-safe, no script.
 */
export function PriceList({ sections, marks = [], titleLevel = 3, labels, className }: PriceListProps) {
  const byId = new Map(marks.map((mark) => [mark.id, mark]))
  const used = marks.filter((mark) =>
    sections.some((s) => s.items.some((item) => item.marks?.includes(mark.id))),
  )
  return (
    <div data-slot="price-list" className={cn('flex flex-col gap-10', className)}>
      <div className="grid gap-x-(--gutter) gap-y-12 lg:grid-cols-2">
        {sections.map((section) => (
          <section key={section.id} data-slot="price-list-section" className="flex min-w-0 flex-col gap-5">
            <div className="flex flex-col gap-1">
              <Heading level={titleLevel} size="h3">
                {section.title}
              </Heading>
              {section.note ? <p className="text-small text-muted">{section.note}</p> : null}
            </div>
            <dl className="flex flex-col divide-y divide-line border-y border-line">
              {section.items.map((item, i) => {
                const itemMarks = (item.marks ?? []).flatMap((id) => byId.get(id) ?? [])
                return (
                  <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 py-4">
                    <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-body font-medium text-ink">
                      {item.name}
                      {itemMarks.map((mark) => (
                        <span
                          key={mark.id}
                          data-slot="price-list-mark"
                          className="rounded-[4px] border border-line-strong px-1 text-label leading-snug font-medium text-muted"
                        >
                          <span aria-hidden="true">{mark.short}</span>
                          <span className="sr-only">{mark.label}</span>
                        </span>
                      ))}
                    </dt>
                    <dd className="col-start-2 row-start-1 text-body font-medium text-ink tabular-nums">
                      {item.price}
                    </dd>
                    {item.description ? (
                      <dd className="col-span-2 text-small text-muted">{item.description}</dd>
                    ) : null}
                    {item.note ? <dd className="col-span-2 text-small text-muted">{item.note}</dd> : null}
                  </div>
                )
              })}
            </dl>
          </section>
        ))}
      </div>
      {used.length ? (
        <div data-slot="price-list-key" className="flex flex-col gap-2">
          <p className="text-small font-medium text-ink">{labels?.key ?? 'Key'}</p>
          <dl className="flex flex-wrap gap-x-5 gap-y-2 text-small text-muted">
            {used.map((mark) => (
              <div key={mark.id} className="flex items-baseline gap-1.5">
                <dt className="rounded-[4px] border border-line-strong px-1 text-label leading-snug font-medium">
                  {mark.short}
                </dt>
                <dd>{mark.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </div>
  )
}
