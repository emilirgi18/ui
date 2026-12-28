import type { ReactNode } from 'react'
import { TextLink } from '../foundations/TextLink.js'
import { RuledList, RuledRow } from './RuledList.js'

export type TimelineEntry = {
  /** The date or year, in even-width figures. */
  when: ReactNode
  text: ReactNode
  /** A link after the text. */
  link?: { label: ReactNode; href: string; external?: boolean }
}

/** Dated rows: when on the left, what happened on the right. */
export function TimelineList({
  entries,
  className,
}: {
  /** The entries, in order: each a date or period, its text and an optional link. */
  entries: readonly TimelineEntry[]
  /** Classes for the list. */
  className?: string
}) {
  return (
    <RuledList className={className}>
      {entries.map((e, i) => (
        <RuledRow
          key={i}
          density="tight"
          className="grid grid-cols-[4.5rem_1fr] gap-3 sm:grid-cols-[7rem_1fr] sm:gap-4"
        >
          <span className="text-body text-muted tabular-nums">{e.when}</span>
          <span className="text-body text-ink">
            {e.text}
            {e.link ? (
              <>
                {' '}
                <TextLink href={e.link.href} external={e.link.external}>
                  {e.link.label}
                </TextLink>
              </>
            ) : null}
          </span>
        </RuledRow>
      ))}
    </RuledList>
  )
}
