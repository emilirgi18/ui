/*
  Opening hours, worked out in the venue's time zone. Pure functions, no React: Hours renders them,
  and the tests run them on fixed dates.
*/

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
/** 'HH:MM', 24-hour. A range may pass midnight: ['18:00', '02:00']. */
export type TimeRange = [string, string]
export type DayHours = TimeRange[] | 'closed'
/** A day left out is closed. */
export type Week = Partial<Record<DayKey, DayHours>>
export type SpecialDay = {
  /** 'YYYY-MM-DD' in the venue's calendar. */
  date: string
  hours: DayHours
  label?: string
}

export const DAYS: readonly DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
/** JavaScript's getDay order: Sunday is 0. */
const BY_JS_DAY: readonly DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

const ranges = (hours: DayHours | undefined): TimeRange[] => (hours && hours !== 'closed' ? hours : [])

/** The seven days from `firstDay`, each with its ranges (none when closed). */
export function dayRows(week: Week, firstDay: DayKey = 'mon'): { day: DayKey; ranges: TimeRange[] }[] {
  const start = DAYS.indexOf(firstDay)
  return DAYS.map((_, i) => {
    const day = DAYS[(start + i) % 7] as DayKey
    return { day, ranges: ranges(week[day]) }
  })
}

export function toMinutes(time: string): number {
  const [h = '0', m = '0'] = time.split(':')
  return Number(h) * 60 + Number(m)
}

/** The venue's date ('YYYY-MM-DD'), weekday and minutes since midnight at `now`. Throws RangeError for an unknown zone. */
export function zonedNow(now: Date, timeZone: string): { date: string; day: DayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '0'
  const date = `${get('year')}-${get('month')}-${get('day')}`
  return { date, day: weekdayOf(date), minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')) }
}

/** `date` moved by `days`, in the calendar (no time zone involved). */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

export function weekdayOf(date: string): DayKey {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number]
  return BY_JS_DAY[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] as DayKey
}

/** The ranges that apply on `date`: a special day's, else its weekday's. */
export function rangesOn(date: string, week: Week, special: readonly SpecialDay[] = []): TimeRange[] {
  const override = special.find((s) => s.date === date)
  return ranges(override ? override.hours : week[weekdayOf(date)])
}

export type HoursStatus =
  { open: true; closesAt: string } | { open: false; opensAt?: { time: string; inDays: number; day: DayKey } }

/**
 * Open or closed at `now` in `timeZone`, and when that changes: closing time while open, the next
 * opening (up to two weeks ahead) while closed. `null` when the time zone is unknown.
 */
export function statusAt(
  now: Date,
  week: Week,
  special: readonly SpecialDay[],
  timeZone: string,
): HoursStatus | null {
  let here: ReturnType<typeof zonedNow>
  try {
    here = zonedNow(now, timeZone)
  } catch (error) {
    if (error instanceof RangeError) return null
    throw error
  }
  const { date, minutes } = here

  // a range from yesterday that runs past midnight
  for (const [from, to] of rangesOn(addDays(date, -1), week, special)) {
    const start = toMinutes(from)
    const end = toMinutes(to)
    if (end <= start && minutes < end) return { open: true, closesAt: to }
  }
  for (const [from, to] of rangesOn(date, week, special)) {
    const start = toMinutes(from)
    let end = toMinutes(to)
    if (end <= start) end += 24 * 60
    if (minutes >= start && minutes < end) return { open: true, closesAt: to }
  }

  for (let inDays = 0; inDays <= 14; inDays++) {
    const day = addDays(date, inDays)
    const starts = rangesOn(day, week, special)
      .map(([from]) => from)
      .filter((from) => inDays > 0 || toMinutes(from) > minutes)
      .sort((a, b) => toMinutes(a) - toMinutes(b))
    if (starts[0]) return { open: false, opensAt: { time: starts[0], inDays, day: weekdayOf(day) } }
  }
  return { open: false }
}

/** Special days from `today` up to `days` ahead, in date order. */
export function upcomingSpecial(special: readonly SpecialDay[], today: string, days = 30): SpecialDay[] {
  const last = addDays(today, days)
  return special.filter((s) => s.date >= today && s.date <= last).sort((a, b) => (a.date < b.date ? -1 : 1))
}
