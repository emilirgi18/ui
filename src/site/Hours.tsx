'use client'
import { useSyncExternalStore, type ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import {
  dayRows,
  statusAt,
  upcomingSpecial,
  zonedNow,
  type DayKey,
  type SpecialDay,
  type TimeRange,
  type Week,
} from './opening-hours.js'
import { DateText } from '../lib/date-text.js'

export type HoursLabels = {
  /** The table's caption, for screen readers. */
  caption?: string
  closed?: string
  openNow?: string
  closedNow?: string
  closesAt?: (time: string) => string
  /** `day` is "today", "tomorrow" or a weekday's name. */
  opensAt?: (day: string, time: string) => string
  today?: string
  tomorrow?: string
  special?: string
}

export type HoursProps = {
  /** The usual hours, by day (`mon` to `sun`); a day left out is closed. */
  week: Week
  /** The venue's IANA zone, "Europe/Tallinn": the status is worked out there, not where the visitor is. */
  timeZone: string
  /** Dates whose hours replace the week's; listed under the week from 30 days before. */
  special?: SpecialDay[]
  /** The day the list starts on. Default 'mon'. */
  firstDay?: DayKey
  /** For day names and times. */
  locale?: string
  /** The "Open now" line. Show it only when the hours are real. */
  showStatus?: boolean
  /**
    Its words, for another language: the caption, closed, open now and the times, today and tomorrow, special
    days.
  */
  labels?: HoursLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

// a minute clock: null on the server and in the first render, so the server's html never claims "Open now"
function subscribeMinute(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>
  const next = () => {
    timer = setTimeout(
      () => {
        onChange()
        next()
      },
      60_000 - (Date.now() % 60_000),
    )
  }
  next()
  return () => clearTimeout(timer)
}
const currentMinute = () => Math.floor(Date.now() / 60_000)
const noMinute = () => null

/** The current minute, updated on the minute; null on the server and while hydrating. Shared with Locations. */
export function useMinute(): Date | null {
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, noMinute)
  return minute === null ? null : new Date(minute * 60_000)
}

export const HOURS_LABELS = {
  caption: 'Opening hours',
  closed: 'Closed',
  openNow: 'Open now',
  closedNow: 'Closed',
  closesAt: (time: string) => `closes at ${time}`,
  opensAt: (day: string, time: string) => `opens ${day} at ${time}`,
  today: 'today',
  tomorrow: 'tomorrow',
  special: 'Special days',
}

const MONDAY = Date.UTC(2024, 0, 1) // a Monday, for naming the days
function dayName(day: DayKey, locale: string, weekday: 'long' | 'short' = 'long') {
  const index = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(day)
  return new DateText(locale, { weekday, timeZone: 'UTC' }).format(MONDAY + index * 86_400_000)
}
export function timeText(time: string, locale: string) {
  const [h = 0, m = 0] = time.split(':').map(Number)
  // a 24-hour clock reads 08:00; a 12-hour one 8:00 AM
  const cycle = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hourCycle
  const hour = cycle === 'h23' || cycle === 'h24' ? '2-digit' : 'numeric'
  return new DateText(locale, { hour, minute: '2-digit', timeZone: 'UTC' }).format(Date.UTC(2024, 0, 1, h, m))
}
export function rangeText(ranges: TimeRange[], locale: string, closed: string) {
  return ranges.length
    ? ranges.map(([from, to]) => `${timeText(from, locale)}–${timeText(to, locale)}`).join(', ')
    : closed
}

/**
 * Opening hours for the week, Monday first, with a line that says whether the venue is open now and
 * until when. The line, today's mark and the special days appear once the page runs, worked out in
 * the venue's time zone, and update every minute; the server renders the week alone, keeping the
 * line's height, so a cached page is never wrong and nothing shifts.
 */
export function Hours({
  week,
  timeZone,
  special = [],
  firstDay = 'mon',
  locale = 'en-GB',
  showStatus = true,
  labels,
  className,
}: HoursProps) {
  const now = useMinute()
  const l = { ...HOURS_LABELS, ...labels }

  let here: ReturnType<typeof zonedNow> | null = null
  if (now) {
    try {
      here = zonedNow(now, timeZone)
    } catch {
      here = null // an unknown zone: the week still shows
    }
  }
  const status = now && here ? statusAt(now, week, special, timeZone) : null
  const soon = here ? upcomingSpecial(special, here.date) : []

  const line = statusLine(status, l, locale)

  return (
    <div data-slot="hours" className={cn('flex flex-col gap-4', className)}>
      {showStatus ? (
        <p data-slot="hours-status" className="min-h-[1.625em] text-body text-muted">
          {line}
        </p>
      ) : null}
      <table className="w-full border-collapse text-body">
        <caption className="sr-only">{l.caption}</caption>
        <tbody>
          {dayRows(week, firstDay).map(({ day, ranges }) => {
            const isToday = here?.day === day
            return (
              <tr
                key={day}
                aria-current={isToday ? 'date' : undefined}
                className={cn('border-b border-line', isToday && 'bg-surface-2 font-medium')}
              >
                <th scope="row" className="py-2.5 pl-3 text-left text-ink [font-weight:inherit]">
                  {dayName(day, locale)}
                </th>
                <td
                  className={cn(
                    'py-2.5 pr-3 text-right tabular-nums',
                    ranges.length ? 'text-ink' : 'text-muted',
                  )}
                >
                  {rangeText(ranges, locale, l.closed)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {soon.length ? (
        <div className="flex flex-col gap-2">
          <p className="text-small font-medium text-muted">{l.special}</p>
          <ul className="flex flex-col">
            {soon.map((s) => (
              <li key={s.date} className="flex justify-between gap-4 border-b border-line py-2 text-body">
                <span>
                  {new DateText(locale, {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    timeZone: 'UTC',
                  }).format(new Date(`${s.date}T00:00:00Z`))}
                  {s.label ? <span className="text-muted"> · {s.label}</span> : null}
                </span>
                <span className="text-right tabular-nums">
                  {rangeText(s.hours === 'closed' ? [] : s.hours, locale, l.closed)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

/** "Open now · closes at 18:00" or "Closed · opens tomorrow at 08:00"; nothing without a status. */
export function statusLine(
  status: ReturnType<typeof statusAt>,
  l: typeof HOURS_LABELS,
  locale: string,
): ReactNode {
  if (status?.open) {
    return (
      <>
        <span className="font-medium text-success">{l.openNow}</span> ·{' '}
        {l.closesAt(timeText(status.closesAt, locale))}
      </>
    )
  }
  if (!status) return null
  const opens = status.opensAt
  const day = opens
    ? opens.inDays === 0
      ? l.today
      : opens.inDays === 1
        ? l.tomorrow
        : dayName(opens.day, locale)
    : null
  return (
    <>
      <span className="font-medium text-ink">{l.closedNow}</span>
      {opens && day ? <> · {l.opensAt(day, timeText(opens.time, locale))}</> : null}
    </>
  )
}
