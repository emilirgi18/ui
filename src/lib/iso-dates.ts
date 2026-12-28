/*
  ISO dates shown the same on the server and in the browser (moved from site/dates.ts for the
  account parts, ADR-022). Pure functions, no React.

  Every value is first turned into a wall-clock time held in a UTC Date, then formatted in UTC, so the
  machine's own zone never moves a day:
  - an instant (a trailing `Z` or `±hh:mm`) is the moment it names, read in `timeZone`;
  - a value without an offset ('2027-03-12', '2027-03-12T10:00') is already the venue's own time and
    is taken as written.
  A value that is not an ISO date gives null; the parts then show it as written.
*/
import { DateText } from './date-text.js'

export const ISO =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?(Z|[+-]\d{2}:\d{2})?$/i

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

export const LONG = { day: 'numeric', month: 'long', year: 'numeric' } as const
export const TIME = { hour: '2-digit', minute: '2-digit' } as const

export const format = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new DateText(locale, { ...options, timeZone: 'UTC' })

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

/**
 * The day alone: "12 March 2027" in en-GB, for a trial's end, an invoice or an invite. An instant
 * (with `Z` or an offset) is the day it falls on in `timeZone`. The value as written when it is not
 * a date.
 */
export function dayText(iso: string, locale = 'en-GB', timeZone = 'UTC'): string {
  const moment = readMoment(iso, timeZone)
  return moment ? format(locale, LONG).format(moment.at) : iso
}
