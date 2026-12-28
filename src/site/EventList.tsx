import { Fragment, type ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { eventDates } from './dates.js'
import { RuledList, RuledRow } from './RuledList.js'

export type EventItem = {
  id: string
  title: ReactNode
  /** The event's page. */
  href?: string
  /**
   * An ISO date or date-time. With `Z` or an offset it is a moment, shown in `timeZone`; without, it is
   * the venue's own time as written ('2027-03-12T10:00').
   */
  start: string
  /** The same, for the end: a span of days, or the closing time on one day. */
  end?: string
  /** Where: "Telliskivi, Tallinn". */
  place?: ReactNode
  /** "Four places left", "Sold out". */
  status?: ReactNode
  /** "€25", "Free": beside the status. */
  price?: ReactNode
  /**
   * Your own words for when, in place of the date line: "Tuesdays from 3 March, 6 weeks" for a
   * course. Screen readers read it in place of the full date; the tile still shows `start`.
   */
  when?: ReactNode
  /** A secondary button on the right from 768px: "Book a place". */
  action?: { label: ReactNode; href: string }
}

export type EventListProps = {
  /** The events, in the order shown: dates, title, place and links. */
  events: EventItem[]
  /** The venue's zone (IANA, 'Europe/Tallinn'): the dates of moments are shown in it. */
  timeZone: string
  /** For the dates and times. */
  locale?: string
  /** The titles' outline level: 2 right under the page's h1 (an index page), 3 under a section's h2, 4 under a group's h3. */
  titleLevel?: 2 | 3 | 4
  /** Shown in place of the list when there are no events. Nothing shows without it. */
  empty?: ReactNode
  /** Classes for the list, or for the line shown when there are no events. */
  className?: string
}

/**
 * Coming events as ruled rows: a date tile, the title, the time and place, a status, a price and an
 * action.
 * The tile is hidden from screen readers, which read the full date instead. The site passes the
 * events to show, in order; the list hides none by date. Server-safe.
 */
export function EventList({
  events,
  timeZone,
  locale = 'en-GB',
  titleLevel = 3,
  empty,
  className,
}: EventListProps) {
  if (!events.length) {
    return empty ? (
      <p data-slot="event-list" data-empty="" className={cn('text-body text-muted', className)}>
        {empty}
      </p>
    ) : null
  }
  return (
    <RuledList data-slot="event-list" className={className}>
      {events.map((event) => {
        const dates = eventDates(event.start, event.end, locale, timeZone)
        // the visible line: the time (or a span across months) and the place
        const line: ReactNode[] = []
        const own = event.when != null && event.when !== false && event.when !== ''
        if (own) line.push(<span key="when">{event.when}</span>)
        else if (!dates) line.push(<span key="when">{event.start}</span>)
        else if (dates.line)
          line.push(
            <span key="when" aria-hidden="true">
              {dates.line}
            </span>,
          )
        if (event.place) line.push(<span key="place">{event.place}</span>)
        return (
          <RuledRow
            key={event.id}
            data-slot="event"
            density="loose"
            className="grid grid-cols-[4.5rem_1fr] items-start gap-x-4 gap-y-4 md:grid-cols-[4.5rem_1fr_auto] md:items-center md:gap-x-6"
          >
            <span
              data-slot="event-date"
              aria-hidden="true"
              className="flex h-[4.5rem] flex-col items-center justify-center rounded-box border border-line bg-surface text-ink tabular-nums"
            >
              {dates ? (
                <>
                  <span className="text-small text-muted">{dates.month}</span>
                  <span
                    className={cn('leading-none', dates.day.length > 2 ? 'text-lead font-medium' : 'text-h3')}
                  >
                    {dates.day}
                  </span>
                </>
              ) : null}
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <Heading level={titleLevel} size="card" className="text-balance">
                {event.href ? (
                  <a href={event.href} className={cn('touch-target rounded-[2px]', focusRing)}>
                    <span className="link-underline">{event.title}</span>
                  </a>
                ) : (
                  event.title
                )}
              </Heading>
              {dates && !own ? (
                <time dateTime={event.start} className="sr-only">
                  {dates.full}
                </time>
              ) : null}
              {line.length ? (
                <span className="flex flex-wrap gap-x-2 text-body text-muted">
                  {line.map((part, index) => (
                    <Fragment key={index}>
                      {index > 0 ? <span aria-hidden="true">·</span> : null}
                      {part}
                    </Fragment>
                  ))}
                </span>
              ) : null}
              {event.status || event.price ? (
                <span className="flex flex-wrap gap-x-2 text-small font-medium text-ink">
                  {event.status ? <span>{event.status}</span> : null}
                  {event.status && event.price ? (
                    <span aria-hidden="true" className="text-muted">
                      ·
                    </span>
                  ) : null}
                  {event.price ? <span data-slot="event-price">{event.price}</span> : null}
                </span>
              ) : null}
            </span>
            {event.action ? (
              <span className="col-start-2 md:col-start-3">
                <ButtonLink href={event.action.href} variant="secondary" size="sm">
                  {event.action.label}
                </ButtonLink>
              </span>
            ) : null}
          </RuledRow>
        )
      })}
    </RuledList>
  )
}
