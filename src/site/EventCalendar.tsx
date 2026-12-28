'use client'
import { useId, useMemo, useState, type ReactNode } from 'react'
import type { CalendarDate, DateValue } from '@internationalized/date'
import { Calendar as RACCalendar, I18nProvider } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { readMoment } from './dates.js'
import { EventList, type EventItem } from './EventList.js'
import {
  CalendarHeader,
  CalendarMonths,
  MonthPreview,
  calendarStyles,
  currentDay,
  firstMonth,
  type FirstDayOfWeek,
} from '../dates/calendar-parts.js'
import { useHydrated } from '../lib/hydrated.js'
import { readDate, writeDate } from '../dates/values.js'
import { DateText } from '../lib/date-text.js'

export type EventCalendarLabels = {
  /** "2 events": in the month's description for screen readers and in the picked day's line. */
  count?: (count: number) => string
  /** Starts the month's description: 'Days with events'. */
  days?: string
  /** The description of a month without events. Default 'No events this month'. */
  none?: string
  /** Under the grid when the picked day has none. Default 'Nothing on this day'. */
  emptyDay?: ReactNode
}

export type EventCalendarProps = {
  /** EventList's events: each marks its days, from `start` to `end`, on the venue's clock. */
  events: EventItem[]
  /** The venue's zone (IANA, 'Europe/Tallinn'). */
  timeZone: string
  /** For the month, days, dates and times. Default 'en-GB'. */
  locale?: string
  /** The month shown first ('2027-03'); else the month of the first event from `today` on. */
  defaultMonth?: string
  /**
   * Today's date ('2027-03-10'): ringed, and the first event from it on is picked at the start.
   * Left out, the ring is worked out in the browser and the month's first event is picked.
   */
  today?: string
  /** The day each week starts on ('mon'); the locale's own without it. */
  firstDayOfWeek?: FirstDayOfWeek
  /** The events' titles' outline level, as EventList. Default 3. */
  titleLevel?: 2 | 3 | 4
  /** Shown under the grid when no day is picked: "Nothing this month". */
  empty?: ReactNode
  /** The calendar's name. Default 'Events'. */
  'aria-label'?: string
  /**
    Its words, for another language: the count, the days, and the lines for a month or a day with no events.
  */
  labels?: EventCalendarLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const DAY = 86_400_000
/** The longest event that marks each of its days: past this, only its first day is marked. */
const MAX_DAYS = 92

const countLabel = (count: number) => (count === 1 ? '1 event' : `${count} events`)

/** Each event under every day it covers, on the venue's clock. */
function byDay(events: EventItem[], timeZone: string) {
  const days = new Map<string, EventItem[]>()
  for (const event of events) {
    const start = readMoment(event.start, timeZone)
    if (!start) continue
    const end = event.end ? readMoment(event.end, timeZone) : null
    const first = Date.UTC(start.at.getUTCFullYear(), start.at.getUTCMonth(), start.at.getUTCDate())
    const last =
      end && end.at >= start.at
        ? Date.UTC(end.at.getUTCFullYear(), end.at.getUTCMonth(), end.at.getUTCDate())
        : first
    const span = Math.min(Math.round((last - first) / DAY), MAX_DAYS)
    for (let n = 0; n <= span; n++) {
      const key = new Date(first + n * DAY).toISOString().slice(0, 10)
      days.set(key, [...(days.get(key) ?? []), event])
    }
  }
  return days
}

/**
  A month of events: each day with events carries a dot, and picking a day lists its events under
  the grid as EventList rows. Screen readers hear the month's days with events as the calendar's
  description, and the picked day's count when it changes. The server renders a still copy of the
  month; the live calendar takes its place once the page's script runs.
*/
export function EventCalendar({
  events,
  timeZone,
  locale = 'en-GB',
  defaultMonth,
  today,
  firstDayOfWeek,
  titleLevel = 3,
  empty,
  'aria-label': ariaLabel = 'Events',
  labels,
  className,
}: EventCalendarProps) {
  const hydrated = useHydrated()
  const days = useMemo(() => byDay(events, timeZone), [events, timeZone])
  const sorted = useMemo(() => [...days.keys()].sort(), [days])
  const upcoming = sorted.find((day) => !today || day >= today) ?? sorted[0]
  const [month] = useState(() => firstMonth(defaultMonth, upcoming, today))
  const [picked, setPicked] = useState<string | null>(() => {
    const prefix = month?.toString().slice(0, 7)
    const inMonth = sorted.filter((day) => day.startsWith(prefix ?? '-'))
    return inMonth.find((day) => !today || day >= today) ?? inMonth[0] ?? null
  })
  const [shown, setShown] = useState(() => month?.toString().slice(0, 7) ?? '')
  const descriptionId = useId()
  const count = labels?.count ?? countLabel

  const dayFormat = new DateText(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const longDay = new DateText(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
  const at = (day: string) => new Date(`${day}T00:00:00Z`)
  const monthDays = sorted.filter((day) => day.startsWith(shown))
  const description = monthDays.length
    ? `${labels?.days ?? 'Days with events'}: ${monthDays
        .map((day) => `${dayFormat.format(at(day))}, ${count(days.get(day)?.length ?? 0)}`)
        .join('; ')}`
    : (labels?.none ?? 'No events this month')

  const dot = (day: string) =>
    days.has(day) ? (
      <span
        aria-hidden="true"
        className="absolute bottom-1 size-1 rounded-full bg-action [[data-selected]>&]:bg-action-ink"
      />
    ) : null

  const pickedEvents = picked ? (days.get(picked) ?? []) : []

  return (
    <div data-slot="event-calendar" className={cn('flex flex-col gap-6', className)}>
      {hydrated ? (
        <I18nProvider locale={locale}>
          <RACCalendar
            data-slot="calendar"
            aria-label={ariaLabel}
            aria-describedby={descriptionId}
            value={readDate(picked) ?? null}
            onChange={(d: DateValue) => setPicked(writeDate(d))}
            onFocusChange={(d: CalendarDate) => setShown(writeDate(d).slice(0, 7))}
            defaultFocusedValue={month ?? undefined}
            firstDayOfWeek={firstDayOfWeek}
            className={calendarStyles(1)}
          >
            <CalendarHeader />
            <CalendarMonths current={currentDay(today, timeZone)} day={dot} />
          </RACCalendar>
        </I18nProvider>
      ) : (
        <MonthPreview
          month={month}
          locale={locale}
          firstDayOfWeek={firstDayOfWeek}
          flags={(d) => ({ selected: d.toString() === picked, current: d.toString() === today })}
          day={dot}
        />
      )}
      <p id={descriptionId} hidden>
        {description}
      </p>
      <div data-slot="event-calendar-day" className="flex flex-col gap-2">
        {picked ? (
          <>
            <p aria-live="polite" className="text-small font-medium text-muted">
              {longDay.format(at(picked))}
              {pickedEvents.length ? (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="sr-only">, </span>
                  {count(pickedEvents.length)}
                </>
              ) : null}
            </p>
            <EventList
              events={pickedEvents}
              timeZone={timeZone}
              locale={locale}
              titleLevel={titleLevel}
              empty={labels?.emptyDay ?? 'Nothing on this day'}
            />
          </>
        ) : empty ? (
          <p className="text-body text-muted">{empty}</p>
        ) : null}
      </div>
    </div>
  )
}
