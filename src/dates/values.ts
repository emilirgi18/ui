/*
  The date parts' values (ADR-017 §2): ISO strings at every public edge, @internationalized/date
  objects inside. A date is YYYY-MM-DD, a time HH:mm (HH:mm:ss with seconds), a date-time
  YYYY-MM-DDTHH:mm on the venue's clock, or with Z or an offset for a moment, which is shown on the
  part's timeZone. Anything else is empty, with one warning per string.
*/
import {
  CalendarDate,
  CalendarDateTime,
  GregorianCalendar,
  Time,
  type AnyCalendarDate,
  getLocalTimeZone,
  parseAbsolute,
  toCalendar,
  toCalendarDate,
  toCalendarDateTime,
  toZoned,
  today as todayOf,
} from '@internationalized/date'

export type Granularity = 'day' | 'hour' | 'minute' | 'second'

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const TIME = /^(\d{2}):(\d{2})(?::(\d{2}))?$/
const WALL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/
const MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/

const warned = new Set<string>()
const production = () =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV === 'production'

/** One console warning per message, left out in a production build. */
export function warnOnce(message: string) {
  if (production() || warned.has(message)) return
  warned.add(message)
  console.warn(`@emilirgi/ui: ${message}`)
}

const two = (n: number) => String(n).padStart(2, '0')

/** A match's groups as numbers; a missing group (no seconds) is 0. */
const numbers = (m: RegExpExecArray) => m.slice(1).map((g) => Number(g ?? 0))

/** True for a date-time with Z or an offset: a moment, not a wall-clock time. */
export const isMoment = (iso: string | null | undefined) => !!iso && MOMENT.test(iso)

/** 'YYYY-MM-DD' to a date; anything else is null (with a warning when it isn't empty). */
export function readDate(iso: string | null | undefined): CalendarDate | null {
  if (iso == null || iso === '') return null
  const m = DATE.exec(iso)
  if (m) {
    const [y = 0, mo = 0, d = 0] = numbers(m)
    const date = new CalendarDate(y, mo, d)
    if (date.toString() === iso) return date
  }
  warnOnce(`"${iso}" is not a date (YYYY-MM-DD), so it is treated as empty.`)
  return null
}

/** 'HH:mm' or 'HH:mm:ss' to a time; anything else is null. */
export function readTime(iso: string | null | undefined): Time | null {
  if (iso == null || iso === '') return null
  const m = TIME.exec(iso)
  const [h = 0, mi = 0, s = 0] = m ? numbers(m) : []
  if (m && h < 24 && mi < 60 && s < 60) return new Time(h, mi, s)
  warnOnce(`"${iso}" is not a time (HH:mm), so it is treated as empty.`)
  return null
}

/**
  A date-time: on the venue's clock as it is, or a moment (Z or an offset) turned into the wall time
  in `timeZone`. A moment without a zone is shown in UTC, with a warning.
*/
export function readDateTime(iso: string | null | undefined, timeZone?: string): CalendarDateTime | null {
  if (iso == null || iso === '') return null
  const m = WALL.exec(iso)
  if (m) {
    const [y = 0, mo = 0, d = 0, h = 0, mi = 0, s = 0] = numbers(m)
    if (h < 24 && mi < 60 && s < 60) {
      const dt = new CalendarDateTime(y, mo, d, h, mi, s)
      if (writeDate(dt) === iso.slice(0, 10)) return dt
    }
  } else if (MOMENT.test(iso)) {
    if (!timeZone) warnOnce(`"${iso}" is a moment but the part has no timeZone, so it is shown in UTC.`)
    try {
      return toCalendarDateTime(parseAbsolute(iso, timeZone ?? 'UTC'))
    } catch {
      /* falls through to the warning */
    }
  }
  warnOnce(`"${iso}" is not a date-time (YYYY-MM-DDTHH:mm), so it is treated as empty.`)
  return null
}

/** A field's value by its granularity: a date for 'day', a date-time otherwise. */
export function readValue(iso: string | null | undefined, granularity: Granularity, timeZone?: string) {
  return granularity === 'day' ? readDate(iso) : readDateTime(iso, timeZone)
}

type DateLike = AnyCalendarDate
type TimeLike = { hour: number; minute: number; second: number }

const gregorian = new GregorianCalendar()

/** Any date (in any calendar system a locale shows) as 'YYYY-MM-DD' in the Gregorian calendar. */
export const writeDate = (d: DateLike) => toCalendar(toCalendarDate(d), gregorian).toString()

export const writeTime = (t: TimeLike, seconds = false) =>
  `${two(t.hour)}:${two(t.minute)}${seconds ? `:${two(t.second)}` : ''}`

export const writeDateTime = (dt: DateLike & TimeLike, seconds = false) =>
  `${writeDate(dt)}T${writeTime(dt, seconds)}`

/** A wall time in `timeZone` as a moment with its offset: '2027-03-12T10:00+02:00'. */
export function writeMoment(dt: CalendarDateTime, timeZone: string, seconds = false) {
  const offset = toZoned(dt, timeZone).offset / 60000
  const sign = offset < 0 ? '-' : '+'
  const abs = Math.abs(offset)
  return `${writeDateTime(dt, seconds)}${sign}${two(Math.floor(abs / 60))}:${two(abs % 60)}`
}

/**
  A field's value back to a string, in the form it came in: a date, a wall date-time, or (when the
  value given was a moment) a moment on `timeZone`.
*/
export function writeValue(
  value: DateLike | (DateLike & TimeLike) | null | undefined,
  granularity: Granularity,
  options: { moment?: boolean; timeZone?: string } = {},
): string | null {
  if (!value) return null
  if (granularity === 'day') return writeDate(value)
  const dt = value as DateLike & TimeLike
  const seconds = granularity === 'second'
  const wall = toCalendar(
    new CalendarDateTime(dt.calendar, dt.era, dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second),
    gregorian,
  )
  return options.moment ? writeMoment(wall, options.timeZone ?? 'UTC', seconds) : writeDateTime(wall, seconds)
}

/** Today's date in `timeZone` (the browser's when left out). Only call it after the page's script runs. */
export const todayIn = (timeZone?: string) => todayOf(timeZone ?? getLocalTimeZone()).toString()

/** The zone a visitor's browser is in. Only call it after the page's script runs. */
export const visitorZone = () => getLocalTimeZone()

/** 'Europe/Tallinn' → 'Tallinn', 'America/Argentina/Buenos_Aires' → 'Buenos Aires'. */
export const zoneCity = (timeZone: string) => (timeZone.split('/').pop() ?? timeZone).replaceAll('_', ' ')
