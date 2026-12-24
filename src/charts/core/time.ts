import {
  CalendarDate,
  CalendarDateTime,
  fromAbsolute,
  startOfWeek,
  toCalendarDate,
  toZoned,
  type ZonedDateTime,
} from '@internationalized/date'
import { niceStep } from './ticks.js'

export type TimeUnit = 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year'

// months and years at their average lengths, so a year of months counts as 12
const MS = {
  second: 1e3,
  minute: 6e4,
  hour: 36e5,
  day: 864e5,
  week: 6048e5,
  month: 2629746e3,
  year: 31556952e3,
}
const STEPS: [TimeUnit, number][] = [
  ['second', 1],
  ['second', 5],
  ['second', 15],
  ['second', 30],
  ['minute', 1],
  ['minute', 5],
  ['minute', 15],
  ['minute', 30],
  ['hour', 1],
  ['hour', 3],
  ['hour', 6],
  ['hour', 12],
  ['day', 1],
  ['day', 2],
  ['week', 1],
  ['month', 1],
  ['month', 3],
  ['month', 6],
  ['year', 1],
]

/** The calendar step that gives about `count` ticks over the span. */
export function timeInterval(min: number, max: number, count: number): { unit: TimeUnit; step: number } {
  const span = max - min
  for (const [unit, step] of STEPS) if (span / (MS[unit] * step) <= count) return { unit, step }
  return { unit: 'year', step: Math.max(1, niceStep(span / MS.year, count)) }
}

const zoned = (date: CalendarDate, zone: string, hour = 0) =>
  toZoned(new CalendarDateTime(date.year, date.month, date.day, hour), zone)
    .toDate()
    .getTime()

/**
 * Ticks at round calendar times in the time zone: days start at local midnight on both sides of a
 * daylight-saving change, hours fall on local hours, weeks start as the locale starts them.
 */
export function timeTicks(
  min: number,
  max: number,
  count: number,
  zone: string,
  locale: string,
): { ticks: number[]; unit: TimeUnit; step: number } {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) return { ticks: [], unit: 'day', step: 1 }
  const { unit, step } = timeInterval(min, max, Math.max(1, count))
  const ticks: number[] = []
  const push = (t: number) => {
    if (t >= min && t <= max && ticks[ticks.length - 1] !== t) ticks.push(t)
  }
  const start: ZonedDateTime = fromAbsolute(min, zone)
  const firstDay = toCalendarDate(start)
  const lastDay = toCalendarDate(fromAbsolute(max, zone))
  const guard = 2000
  if (unit === 'second' || unit === 'minute') {
    const field = unit === 'second' ? 'second' : 'minute'
    let t =
      unit === 'second'
        ? start.set({ second: Math.floor(start.second / step) * step, millisecond: 0 })
        : start.set({ minute: Math.floor(start.minute / step) * step, second: 0, millisecond: 0 })
    for (let i = 0; i < guard && t.toDate().getTime() <= max; i++) {
      push(t.toDate().getTime())
      t = t.add(field === 'second' ? { seconds: step } : { minutes: step })
    }
  } else if (unit === 'hour') {
    for (let d = firstDay, i = 0; d.compare(lastDay) <= 0 && i < guard; d = d.add({ days: 1 }), i++)
      for (let h = 0; h < 24; h += step) push(zoned(d, zone, h))
  } else if (unit === 'day') {
    for (let d = firstDay, i = 0; d.compare(lastDay) <= 0 && i < guard * 4; d = d.add({ days: 1 }), i++)
      if ((d.day - 1) % step === 0) push(zoned(d, zone))
  } else if (unit === 'week') {
    for (
      let d = startOfWeek(firstDay, locale), i = 0;
      d.compare(lastDay) <= 0 && i < guard;
      d = d.add({ weeks: 1 }), i++
    )
      push(zoned(d, zone))
  } else if (unit === 'month') {
    for (
      let d = firstDay.set({ day: 1 }), i = 0;
      d.compare(lastDay) <= 0 && i < guard;
      d = d.add({ months: 1 }), i++
    )
      if ((d.month - 1) % step === 0) push(zoned(d, zone))
  } else {
    for (
      let y = Math.ceil(firstDay.year / step) * step, i = 0;
      y <= lastDay.year && i < guard;
      y += step, i++
    )
      push(zoned(new CalendarDate(y, 1, 1), zone))
  }
  return { ticks, unit, step }
}

/** Is every time at local midnight in the zone (daily data, shown without a time of day)? */
export function allMidnight(times: Iterable<number>, zone: string): boolean {
  let n = 0
  for (const t of times) {
    const z = fromAbsolute(t, zone)
    if (z.hour !== 0 || z.minute !== 0 || z.second !== 0 || z.millisecond !== 0) return false
    if (++n > 500) break
  }
  return true
}

/** The local calendar date parts of an instant, for labels that change with the day, month or year. */
export function parts(t: number, zone: string) {
  const z = fromAbsolute(t, zone)
  return { year: z.year, month: z.month, day: z.day, hour: z.hour, minute: z.minute }
}
