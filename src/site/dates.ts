/*
  Dates for posts and events, the same on the server and in the browser. Pure functions, no React.

  Every value is first turned into a wall-clock time held in a UTC Date, then formatted in UTC, so the
  machine's own zone never moves a day:
  - an instant (a trailing `Z` or `±hh:mm`) is the moment it names, read in `timeZone`;
  - a value without an offset ('2027-03-12', '2027-03-12T10:00') is already the venue's own time and
    is taken as written.
  A value that is not an ISO date gives null; the parts then show it as written.
*/

const ISO = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?(Z|[+-]\d{2}:\d{2})?$/i

export type Moment = {
  /** The wall-clock time, in a Date's UTC fields. */
  at: Date
  /** The value had a time of day, not only a date. */
  hasTime: boolean
}

/** The value as the venue's wall-clock time, or null when it is not an ISO date. */
export function readMoment(iso: string, timeZone = 'UTC'): Moment | null {
  const match = ISO.exec(iso.trim())
  if (!match) return null
  const [, y, mo, d, h, mi, s, offset] = match
  const hasTime = h !== undefined
  if (offset) {
    const instant = new Date(iso.trim())
    if (Number.isNaN(instant.getTime())) return null
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(instant)
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((p) => p.type === type)?.value ?? 0)
    return {
      at: new Date(
        Date.UTC(part('year'), part('month') - 1, part('day'), part('hour'), part('minute'), part('second')),
      ),
      hasTime,
    }
  }
  const at = new Date(
    Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h ?? 0), Number(mi ?? 0), Number(s ?? 0)),
  )
  // 2027-02-30 rolls over into March: not a date
  if (at.getUTCMonth() !== Number(mo) - 1 || at.getUTCDate() !== Number(d)) return null
  return { at, hasTime }
}

const LONG = { day: 'numeric', month: 'long', year: 'numeric' } as const
const TIME = { hour: '2-digit', minute: '2-digit' } as const

const format = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })

/** A post's date: "30 November 2026" in en-GB, worked out in UTC. The value as written when it is not a date. */
export function longDate(iso: string, locale = 'en-GB'): string {
  const moment = readMoment(iso)
  return moment ? format(locale, LONG).format(moment.at) : iso
}

/**
 * A date, or a date and time: "12 March 2027" or "12 March 2027 at 14:05" in en-GB. An instant
 * (with `Z` or an offset) is shown in `timeZone`; a value without one as written. The value as
 * written when it is not a date.
 */
export function dateTimeText(iso: string, locale = 'en-GB', timeZone = 'UTC'): string {
  const moment = readMoment(iso, timeZone)
  if (!moment) return iso
  return format(locale, moment.hasTime ? { ...LONG, ...TIME } : LONG).format(moment.at)
}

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
