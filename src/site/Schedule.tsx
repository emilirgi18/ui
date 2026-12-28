import type { ReactNode } from 'react'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { warnOnce } from '../lib/warn.js'
import { readMoment } from './dates.js'
import { ZoneNote } from './ZoneNote.js'
import { DateText } from '../lib/date-text.js'

export type ScheduleTrack = {
  id: string
  /** The column's heading from 1024px, and each session's room below it. */
  name: string
}

export type ScheduleSession = {
  id: string
  title: ReactNode
  /** '2027-04-17T10:00' on the venue's clock, or a moment with `Z` or an offset, shown in `timeZone`. */
  start: string
  end: string
  /** A track's id, or 'all' for a session every track shares: a keynote, lunch. */
  track?: string
  /** Where, when it isn't the track's name. */
  room?: ReactNode
  speakers?: ReactNode
  /** The session's page. */
  href?: string
}

export type ScheduleProps = {
  /**
    The sessions: each a title, a start and end, a room or track, and who leads it. Sorted by day and time.
  */
  sessions: ScheduleSession[]
  /** Columns side by side from 1024px. Left out, every day is one list. */
  tracks?: ScheduleTrack[]
  /** The venue's zone (IANA, 'Europe/Tallinn'). */
  timeZone: string
  /** For the dates and times. Default 'en-GB'. */
  locale?: string
  /** The days' outline level; each session's title is one below it. Default 3, under a section's h2. */
  titleLevel?: 2 | 3 | 4 | 5
  /** Its words, for another language: the note for a visitor in another zone. */
  labels?: {
    /** The note for a visitor in another zone; `{city}` becomes the venue's city. */
    zone?: string
  }
  /** Classes for its root, merged with its own. */
  className?: string
}

/** The grid's caps: site.css holds a rule for each row line and column up to these. */
const MAX_TRACKS = 6
const MAX_TIMES = 48

type Item = { session: ScheduleSession; start: Date; end: Date | null; day: string }
type Grid = { times: number[]; column: Map<string, number> }

/** The day's grid, or null when it shows as the list: no tracks, too many, a clash, a missing end. */
function gridFor(items: Item[], tracks: ScheduleTrack[] | undefined, day: string): Grid | null {
  if (!tracks?.length) return null
  if (tracks.length > MAX_TRACKS) {
    warnOnce(`Schedule shows ${tracks.length} tracks as a list: the grid holds ${MAX_TRACKS}.`)
    return null
  }
  const column = new Map(tracks.map((track, index) => [track.id, index]))
  for (const { session, end } of items) {
    if (!end) return null
    if (session.track !== 'all' && !column.has(session.track ?? '')) {
      warnOnce(`Schedule shows ${day} as a list: session "${session.id}" has no known track.`)
      return null
    }
  }
  const times = [...new Set(items.flatMap((i) => [i.start.getTime(), i.end?.getTime() ?? 0]))].sort(
    (a, b) => a - b,
  )
  if (times.length > MAX_TIMES) {
    warnOnce(
      `Schedule shows ${day} as a list: it has ${times.length} start or end times, the grid ${MAX_TIMES}.`,
    )
    return null
  }
  for (const track of tracks) {
    const inTrack = items.filter((i) => i.session.track === track.id || i.session.track === 'all')
    for (let n = 1; n < inTrack.length; n++) {
      const before = inTrack[n - 1]
      const item = inTrack[n]
      if (before?.end && item && item.start < before.end) {
        warnOnce(
          `Schedule shows ${day} as a list: "${before.session.id}" and "${item.session.id}" overlap in one track.`,
        )
        return null
      }
    }
  }
  return { times, column }
}

/**
 * A programme by day. From 1024px, with `tracks`: times down the left, a column per track, each
 * session as tall as it runs; a session for 'all' spans the columns. Below that, or without tracks,
 * one list by start time. Times are the venue's, with a note for visitors elsewhere (after the
 * page's script runs). Rows are placed by attributes and site.css, never inline styles (CSP).
 * Server-safe.
 */
export function Schedule({
  sessions,
  tracks,
  timeZone,
  locale = 'en-GB',
  titleLevel = 3,
  labels,
  className,
}: ScheduleProps) {
  const time = new DateText(locale, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
  const dayName = new DateText(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
  const order = new Map(tracks?.map((track, index) => [track.id, index]))
  const items = sessions
    .flatMap((session): Item[] => {
      const start = readMoment(session.start, timeZone)
      if (!start?.hasTime) {
        warnOnce(`Schedule leaves out session "${session.id}": "${session.start}" is not a date and time.`)
        return []
      }
      const end = readMoment(session.end, timeZone)
      const ends = end?.hasTime && end.at > start.at ? end.at : null
      return [{ session, start: start.at, end: ends, day: start.at.toISOString().slice(0, 10) }]
    })
    .sort(
      (a, b) =>
        a.start.getTime() - b.start.getTime() ||
        (order.get(a.session.track ?? '') ?? -1) - (order.get(b.session.track ?? '') ?? -1),
    )
  const days = new Map<string, Item[]>()
  for (const item of items) days.set(item.day, [...(days.get(item.day) ?? []), item])
  const sessionLevel = (titleLevel + 1) as 3 | 4 | 5 | 6
  const trackName = new Map(tracks?.map((track) => [track.id, track.name]))

  return (
    <div data-slot="schedule" className={cn('flex flex-col gap-12', className)}>
      <ZoneNote timeZone={timeZone} label={labels?.zone} className="-mb-8" />
      {[...days].map(([day, dayItems]) => {
        const grid = gridFor(dayItems, tracks, day)
        const line = (at: Date) => (grid ? grid.times.indexOf(at.getTime()) + 2 : undefined)
        return (
          <div key={day} className="flex flex-col gap-4">
            <Heading level={titleLevel} size="h3">
              <time dateTime={day}>{dayName.format(dayItems[0]?.start)}</time>
            </Heading>
            <div
              data-slot="schedule-day"
              data-tracks={grid ? tracks?.length : undefined}
              className={grid ? 'max-lg:flex max-lg:flex-col' : 'flex flex-col'}
            >
              {grid
                ? tracks?.map((track, index) => (
                    <span
                      key={track.id}
                      aria-hidden="true"
                      data-row-start="1"
                      data-track={index + 2}
                      className="hidden pb-1 text-small font-medium text-muted lg:block"
                    >
                      {track.name}
                    </span>
                  ))
                : null}
              {grid
                ? grid.times.map((at, index) => (
                    <span
                      key={at}
                      aria-hidden="true"
                      data-row-start={index + 2}
                      data-track="1"
                      className="hidden pt-3 text-small text-muted tabular-nums lg:block"
                    >
                      {time.format(new Date(at))}
                    </span>
                  ))
                : null}
              {dayItems.map(({ session, start, end }) => {
                const shared = session.track === 'all'
                const room = session.room ?? (session.track ? trackName.get(session.track) : undefined)
                return (
                  <div
                    key={session.id}
                    data-slot="schedule-session"
                    data-row-start={line(start)}
                    data-row-end={end ? line(end) : undefined}
                    data-track={
                      grid ? (shared ? 'all' : (grid.column.get(session.track ?? '') ?? 0) + 2) : undefined
                    }
                    className={cn(
                      'grid gap-x-6 gap-y-1 border-t border-line py-4 sm:grid-cols-[8rem_1fr]',
                      grid && 'lg:flex lg:flex-col lg:rounded-box lg:border lg:bg-surface lg:p-3',
                      grid && shared && 'lg:bg-surface-2',
                    )}
                  >
                    <span className="text-small text-muted tabular-nums">
                      {end ? time.formatRange(start, end) : time.format(start)}
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                      <Heading level={sessionLevel} size="card" className="text-pretty">
                        {session.href ? (
                          <a href={session.href} className={cn('rounded-[2px]', focusRing)}>
                            <span className="link-underline">{session.title}</span>
                          </a>
                        ) : (
                          session.title
                        )}
                      </Heading>
                      {session.speakers ? <p className="text-small text-ink">{session.speakers}</p> : null}
                      {room ? (
                        <p
                          className={cn(
                            'text-small text-muted',
                            grid && !session.room && !shared && 'lg:sr-only',
                          )}
                        >
                          {room}
                        </p>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
