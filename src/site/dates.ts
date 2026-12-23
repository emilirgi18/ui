/*
  Dates for posts and events, the same on the server and in the browser. Pure functions, no React.
  The ISO reading and the long date live in lib/iso-dates.ts (ADR-022) and are re-exported here.
*/
import { format, LONG, readMoment, TIME } from '../lib/iso-dates.js'

export { dateTimeText, longDate, readMoment, type Moment } from '../lib/iso-dates.js'

const sameDay = (a: Date, b: Date) => a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10)
const sameMonth = (a: Date, b: Date) => a.toISOString().slice(0, 7) === b.toISOString().slice(0, 7)

export type EventDates = {
  /** The tile's month ("Mar"). */
  month: string
  /** The tile's day: "12", or "12–14" for a span inside one month. */
  day: string
  /** The full date or range, with times when given: what a screen reader hears. */
  full: string
  /** What the visible line shows of the time: "10:00–16:00", a range of days across months, or nothing. */
  line: string | null
}

/**
 * An event's dates in its venue's zone. Null when `start` is not an ISO date; an `end` that is not one,
 * or that comes before `start`, is left out.
 */
export function eventDates(
  start: string,
  end: string | undefined,
  locale = 'en-GB',
  timeZone = 'UTC',
): EventDates | null {
  const from = readMoment(start, timeZone)
  if (!from) return null
  const read = end === undefined ? null : readMoment(end, timeZone)
  const to = read && read.at.getTime() >= from.at.getTime() ? read : null
  const withTime = from.hasTime && (!to || to.hasTime)
  const fullFormat = format(locale, withTime ? { ...LONG, ...TIME } : LONG)
  const month = format(locale, { month: 'short' }).format(from.at)
  const dayOf = (date: Date) => format(locale, { day: 'numeric' }).format(date)

  if (!to || sameDay(from.at, to.at)) {
    const times = withTime
      ? to && to.at.getTime() !== from.at.getTime()
        ? format(locale, TIME).formatRange(from.at, to.at)
        : format(locale, TIME).format(from.at)
      : null
    const full =
      to && withTime && to.at.getTime() !== from.at.getTime()
        ? fullFormat.formatRange(from.at, to.at)
        : fullFormat.format(from.at)
    return { month, day: dayOf(from.at), full, line: times }
  }

  const full = fullFormat.formatRange(from.at, to.at)
  if (sameMonth(from.at, to.at)) {
    return { month, day: `${dayOf(from.at)}–${dayOf(to.at)}`, full, line: null }
  }
  return { month, day: dayOf(from.at), full, line: format(locale, LONG).formatRange(from.at, to.at) }
}

/**
 * The moment a value stands for: a date alone is an all-day date (midnight UTC in `at`); a time
 * without an offset is the venue's wall time in `timeZone`, turned into the UTC moment it names
 * (across summer-time changes); a value with `Z` or an offset is that moment. Null when not a date.
 */
export function instantOf(iso: string, timeZone = 'UTC'): { at: Date; allDay: boolean } | null {
  const wall = readMoment(iso)
  if (!wall) return null
  if (!wall.hasTime) return { at: wall.at, allDay: true }
  if (/(Z|[+-]\d{2}:\d{2})$/i.test(iso.trim())) return { at: new Date(iso.trim()), allDay: false }
  const target = wall.at.getTime()
  // the zone's offset at a moment: its wall time there, less the moment itself
  const offsetAt = (t: number) => (readMoment(new Date(t).toISOString(), timeZone)?.at.getTime() ?? t) - t
  let t = target - offsetAt(target)
  const again = offsetAt(t)
  if (target - t !== again) t = target - again
  return { at: new Date(t), allDay: false }
}

export { zoneCity } from '../lib/zone.js'
