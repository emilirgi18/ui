import {
  fromAbsolute,
  getDayOfWeek,
  startOfWeek,
  toCalendarDate,
  type CalendarDate,
} from '@internationalized/date'
import { DateText } from '../../lib/date-text.js'

export interface Day {
  /** Midnight of the day, in the zone (epoch ms). */
  t: number
  /** Midnight of its week's first day, as the locale starts the week. */
  week: number
  /** 0 for the locale's first day of the week, to 6. */
  weekday: number
  date: CalendarDate
}

const midnight = (date: CalendarDate, zone: string) => date.toDate(zone).getTime()

/** A moment's day, week and place in the week, in the zone and the locale's week. */
export function dayOf(t: number, zone: string, locale: string): Day {
  const date = toCalendarDate(fromAbsolute(t, zone))
  return {
    t: midnight(date, zone),
    week: midnight(startOfWeek(date, locale), zone),
    weekday: getDayOfWeek(date, locale),
    date,
  }
}

/** Every day from the first moment's day to the last's, in order (at most about 3 years). */
export function daysBetween(from: number, to: number, zone: string, locale: string): Day[] {
  const first = dayOf(Math.min(from, to), zone, locale)
  const last = dayOf(Math.max(from, to), zone, locale)
  const out: Day[] = []
  let date = first.date
  for (let i = 0; i < 1100 && date.compare(last.date) <= 0; i++) {
    const t = midnight(date, zone)
    out.push({ ...dayOf(t, zone, locale), t })
    date = date.add({ days: 1 })
  }
  return out
}

/** The locale's short weekday names, from its first day of the week. */
export function weekdayNames(locale: string, zone: string, weekStart: number): string[] {
  const f = new DateText(locale, { weekday: 'short', timeZone: zone })
  return Array.from({ length: 7 }, (_, i) => f.format(new Date(weekStart + i * 864e5 + 12 * 36e5)))
}
