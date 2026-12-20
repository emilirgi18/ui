import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  isMoment,
  readDate,
  readDateTime,
  readTime,
  readValue,
  todayIn,
  writeDate,
  writeDateTime,
  writeMoment,
  writeTime,
  writeValue,
  zoneCity,
} from './values.js'
import { CalendarDateTime, toCalendar, BuddhistCalendar, parseDate } from '@internationalized/date'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('reading ISO strings', () => {
  it('reads dates, times and wall date-times', () => {
    expect(readDate('2027-03-12')?.toString()).toBe('2027-03-12')
    expect(readTime('09:05')?.toString()).toBe('09:05:00')
    expect(readTime('23:59:30')?.toString()).toBe('23:59:30')
    expect(readDateTime('2027-03-12T10:00')?.toString()).toBe('2027-03-12T10:00:00')
    expect(readDateTime('2027-03-12T10:00:15')?.toString()).toBe('2027-03-12T10:00:15')
  })

  it('treats empty values as empty without a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(readDate('')).toBeNull()
    expect(readDate(undefined)).toBeNull()
    expect(readTime(null)).toBeNull()
    expect(readDateTime('')).toBeNull()
    expect(warn).not.toHaveBeenCalled()
  })

  it('treats a string it cannot read as empty, warning once per string', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const bad of ['2027-02-30', '2027-13-01', '12/03/2027', '2027-3-12'])
      expect(readDate(bad)).toBeNull()
    expect(readDate('2027-02-30')).toBeNull()
    expect(warn).toHaveBeenCalledTimes(4)
    expect(warn.mock.calls[0]![0]).toContain('"2027-02-30" is not a date')
    expect(readTime('24:00')).toBeNull()
    expect(readTime('9:00')).toBeNull()
    expect(readDateTime('2027-03-12T25:00')).toBeNull()
    expect(readDateTime('2027-03-12 10:00')).toBeNull()
  })

  it('shows a moment as the wall time on the venue’s clock, across a summer-time change', () => {
    expect(readDateTime('2027-03-12T08:00Z', 'Europe/Tallinn')?.toString()).toBe('2027-03-12T10:00:00')
    expect(readDateTime('2027-03-12T08:00:00.000Z', 'Pacific/Auckland')?.toString()).toBe(
      '2027-03-12T21:00:00',
    )
    expect(readDateTime('2027-03-12T10:00-05:00', 'America/Los_Angeles')?.toString()).toBe(
      '2027-03-12T07:00:00',
    )
    // Tallinn moves to summer time at 03:00 on 28 March 2027 (03:00 becomes 04:00)
    expect(readDateTime('2027-03-28T00:30Z', 'Europe/Tallinn')?.toString()).toBe('2027-03-28T02:30:00')
    expect(readDateTime('2027-03-28T01:30Z', 'Europe/Tallinn')?.toString()).toBe('2027-03-28T04:30:00')
  })

  it('shows a moment without a zone in UTC, with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(readDateTime('2027-04-01T08:00Z')?.toString()).toBe('2027-04-01T08:00:00')
    expect(warn.mock.calls[0]![0]).toContain('no timeZone')
  })

  it('reads by granularity', () => {
    expect(readValue('2027-03-12', 'day')?.toString()).toBe('2027-03-12')
    expect(readValue('2027-03-12T10:30', 'minute')?.toString()).toBe('2027-03-12T10:30:00')
  })

  it('tells moments from wall times', () => {
    expect(isMoment('2027-03-12T10:00Z')).toBe(true)
    expect(isMoment('2027-03-12T10:00+02:00')).toBe(true)
    expect(isMoment('2027-03-12T10:00')).toBe(false)
    expect(isMoment('2027-03-12')).toBe(false)
  })
})

describe('writing ISO strings', () => {
  it('writes dates, times and date-times short, with seconds only when asked', () => {
    expect(writeDate(parseDate('2027-03-02'))).toBe('2027-03-02')
    expect(writeTime({ hour: 9, minute: 5, second: 0 })).toBe('09:05')
    expect(writeTime({ hour: 9, minute: 5, second: 7 }, true)).toBe('09:05:07')
    expect(writeDateTime(new CalendarDateTime(2027, 3, 12, 10, 0))).toBe('2027-03-12T10:00')
  })

  it('writes the Gregorian date whatever calendar a locale shows', () => {
    const buddhist = toCalendar(parseDate('2027-03-12'), new BuddhistCalendar())
    expect(buddhist.year).toBe(2570)
    expect(writeDate(buddhist)).toBe('2027-03-12')
    expect(writeValue(buddhist, 'day')).toBe('2027-03-12')
  })

  it('writes a moment with the zone’s offset on that day', () => {
    expect(writeMoment(new CalendarDateTime(2027, 3, 12, 10, 0), 'Europe/Tallinn')).toBe(
      '2027-03-12T10:00+02:00',
    )
    expect(writeMoment(new CalendarDateTime(2027, 7, 12, 10, 0), 'Europe/Tallinn')).toBe(
      '2027-07-12T10:00+03:00',
    )
    expect(writeMoment(new CalendarDateTime(2027, 3, 12, 10, 0), 'America/St_Johns')).toBe(
      '2027-03-12T10:00-03:30',
    )
  })

  it('writes in the form the value came in', () => {
    const dt = new CalendarDateTime(2027, 3, 12, 10, 0)
    expect(writeValue(null, 'day')).toBeNull()
    expect(writeValue(dt, 'day')).toBe('2027-03-12')
    expect(writeValue(dt, 'minute')).toBe('2027-03-12T10:00')
    expect(writeValue(dt, 'second')).toBe('2027-03-12T10:00:00')
    expect(writeValue(dt, 'minute', { moment: true, timeZone: 'Europe/Tallinn' })).toBe(
      '2027-03-12T10:00+02:00',
    )
  })

  it('round-trips a moment through the venue’s clock', () => {
    const shown = readDateTime('2027-03-12T08:00Z', 'Europe/Tallinn')
    const back = writeValue(shown, 'minute', { moment: true, timeZone: 'Europe/Tallinn' })!
    expect(new Date(back).toISOString()).toBe('2027-03-12T08:00:00.000Z')
  })
})

describe('today and zones', () => {
  it('gives today in the zone asked, far east and far west of UTC', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2027-03-12T11:30:00Z'))
    expect(todayIn('UTC')).toBe('2027-03-12')
    expect(todayIn('Pacific/Auckland')).toBe('2027-03-13')
    expect(todayIn('Pacific/Honolulu')).toBe('2027-03-12')
    vi.setSystemTime(new Date('2027-03-12T23:30:00Z'))
    expect(todayIn('Pacific/Honolulu')).toBe('2027-03-12')
    expect(todayIn('Europe/Tallinn')).toBe('2027-03-13')
  })

  it('names a zone by its city', () => {
    expect(zoneCity('Europe/Tallinn')).toBe('Tallinn')
    expect(zoneCity('America/Argentina/Buenos_Aires')).toBe('Buenos Aires')
    expect(zoneCity('UTC')).toBe('UTC')
  })
})
