import type { ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import type { PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'
import { warnOnce } from '../lib/warn.js'
import { AddToCalendar, type AddToCalendarLabels } from './AddToCalendar.js'
import { eventDates } from './dates.js'
import { HeroCover } from './HeroCover.js'
import { ZoneNote } from './ZoneNote.js'

export type EventHeaderCalendar = {
  /** The app's `.ics` route; left out, the file is built into the page. */
  icsUrl?: string
  /** The event's name in the calendar, when `title` isn't plain text. */
  title?: string
  /** The place in the calendar, when `place` isn't plain text. */
  place?: string
  description?: string
  /** The event's page, written into the calendar entry. */
  url?: string
  uid?: string
  /** The button's words. Default 'Add to calendar'. */
  label?: string
  labels?: AddToCalendarLabels
}

export type EventHeaderProps = {
  /** The h1: the event's name. */
  title: ReactNode
  /** One or two sentences under the title. */
  lead?: ReactNode
  /**
   * '2027-04-17T10:00' on the venue's clock, a moment with `Z` or an offset (shown in `timeZone`), or a
   * date alone for a day-long event.
   */
  start: string
  /** The same, for the end: the closing time, or the last day. */
  end?: string
  /** The venue's zone (IANA, 'Europe/Tallinn'). */
  timeZone: string
  /** For the date and time. Default 'en-GB'. */
  locale?: string
  /** Where: "Telliskivi, Tallinn". */
  place?: ReactNode
  /** "Free entry", "Sold out". */
  status?: ReactNode
  /** The main button: "Get a free ticket". */
  action?: { label: ReactNode; href: string }
  /** AddToCalendar beside the button; `false` leaves it out. */
  calendar?: EventHeaderCalendar | false
  /**
   * The cover, at the wrap's width under the words (pass `priority`). It starts on the first screen and
   * is cut by its bottom edge. Without one, the header is as tall as its words.
   */
  photo?: Omit<PhotoProps, 'frameClassName'>
  /** Its words, for another language: the note for a visitor in another zone. */
  labels?: {
    /** The note for a visitor in another zone; `{city}` becomes the venue's city. */
    zone?: string
  }
  /** The h1's id (the section's aria-labelledby). */
  id?: string
  /** Classes for the `<section>`, merged with its own. */
  className?: string
}

/** Columns 1 to 8 of the wrap, as ArticleHeader. */
const EIGHT = 'lg:w-[calc((100%-11*var(--gutter))*8/12+7*var(--gutter))]'

const plain = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : undefined

/**
 * One event's first screen (needs site.css): the title, a lead, the date and time on the venue's
 * clock (a note for visitors on another, after the page's script runs), the place and status, the
 * main button and Add to calendar; then an optional cover cut by the screen's edge. Server-safe.
 */
export function EventHeader({
  title,
  lead,
  start,
  end,
  timeZone,
  locale = 'en-GB',
  place,
  status,
  action,
  calendar = {},
  photo,
  labels,
  id = 'event-title',
  className,
}: EventHeaderProps) {
  const dates = eventDates(start, end, locale, timeZone)
  const calendarTitle = calendar ? (calendar.title ?? plain(title)) : undefined
  if (calendar && !calendarTitle) {
    warnOnce('EventHeader leaves out Add to calendar: its title is not plain text; pass calendar.title.')
  }
  return (
    <section
      data-slot="event-header"
      data-hero="event"
      data-cover={photo ? undefined : 'none'}
      aria-labelledby={id}
      className={cn(
        photo
          ? 'section hero overflow-clip'
          : 'pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))] pb-(--hpadb)',
        className,
      )}
    >
      <div className="wrap">
        <div className="flex h-full flex-col">
          <div data-slot="hero-text" className={cn('flex flex-col items-start', EIGHT)}>
            <h1 id={id} className="text-h1 tracking-display-xl text-balance text-ink">
              {title}
            </h1>
            {lead ? <p className="mt-6 max-w-[60ch] text-lead text-pretty text-ink">{lead}</p> : null}
            <div data-slot="event-facts" className="mt-8 flex flex-col gap-1">
              <p className="text-lead font-medium text-ink tabular-nums">
                {dates ? <time dateTime={start}>{dates.full}</time> : start}
              </p>
              <ZoneNote timeZone={timeZone} label={labels?.zone} />
              {place ? <p className="text-body text-muted">{place}</p> : null}
              {status ? <p className="mt-1 text-small font-medium text-ink">{status}</p> : null}
            </div>
            {action || (calendar && calendarTitle) ? (
              <div className="mt-8 flex flex-wrap items-start gap-3 max-sm:w-full max-sm:flex-col max-sm:items-stretch">
                {action ? (
                  <ButtonLink href={action.href} className="max-sm:w-full">
                    {action.label}
                  </ButtonLink>
                ) : null}
                {calendar && calendarTitle ? (
                  <AddToCalendar
                    event={{
                      title: calendarTitle,
                      start,
                      end,
                      timeZone,
                      place: calendar.place ?? plain(place),
                      description: calendar.description,
                      url: calendar.url,
                      uid: calendar.uid,
                    }}
                    icsUrl={calendar.icsUrl}
                    label={calendar.label}
                    labels={calendar.labels}
                    className="max-sm:w-full"
                  />
                ) : null}
              </div>
            ) : null}
          </div>
          {photo ? <HeroCover photo={photo} /> : null}
        </div>
      </div>
    </section>
  )
}
