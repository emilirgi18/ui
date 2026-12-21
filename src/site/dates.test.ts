import { afterEach, describe, expect, it } from 'vitest'
import { dateTimeText, eventDates, longDate, readMoment } from './dates.js'

// ICU puts thin or no-break spaces around range dashes, and versions differ: compare words, not spaces
const words = (text: string | null | undefined) => text?.replace(/\s+/g, ' ').replace(/ ?– ?/g, '–')

describe('longDate', () => {
  it('shows a post date in UTC, the same on any machine', () => {
    expect(longDate('2026-11-30')).toBe('30 November 2026')
    expect(longDate('2026-11-30', 'en-US')).toBe('November 30, 2026')
    // 23:30 in New York is already 1 December in UTC
    expect(longDate('2026-11-30T23:30:00-05:00')).toBe('1 December 2026')
  })

  it('shows a value that is not a date as written', () => {
    expect(longDate('soon')).toBe('soon')
    expect(longDate('2027-02-30')).toBe('2027-02-30')
    expect(readMoment('2026-13-01')).toBeNull()
  })
})

describe('eventDates', () => {
  it('takes a value without an offset as the venue’s own time, in any zone', () => {
    for (const zone of ['Pacific/Auckland', 'America/Los_Angeles', 'UTC']) {
      const dates = eventDates('2027-03-12T10:00', '2027-03-12T16:00', 'en-GB', zone)
      expect(dates?.month).toBe('Mar')
      expect(dates?.day).toBe('12')
      expect(words(dates?.full)).toBe('12 March 2027, 10:00–16:00')
      expect(words(dates?.line)).toBe('10:00–16:00')
    }
  })

  it('reads an instant in the venue’s zone, far east and far west of UTC', () => {
    // 22:30 UTC on 12 March: 11:30 on the 13th in Auckland (UTC+13), 14:30 on the 12th in Los Angeles (UTC−8)
    const auckland = eventDates('2027-03-12T22:30:00Z', undefined, 'en-GB', 'Pacific/Auckland')
    expect(auckland?.day).toBe('13')
    expect(words(auckland?.full)).toBe('13 March 2027 at 11:30')
    const losAngeles = eventDates('2027-03-12T22:30:00Z', undefined, 'en-GB', 'America/Los_Angeles')
    expect(losAngeles?.day).toBe('12')
    expect(words(losAngeles?.line)).toBe('14:30')
  })

  it('reads a value with an offset as the moment it names', () => {
    // 01:00 at +02:00 is 23:00 UTC on 11 March
    const losAngeles = eventDates('2027-03-12T01:00+02:00', undefined, 'en-GB', 'America/Los_Angeles')
    expect(losAngeles?.day).toBe('11')
    expect(words(losAngeles?.full)).toBe('11 March 2027 at 15:00')
    const auckland = eventDates('2027-03-12T01:00+02:00', undefined, 'en-GB', 'Pacific/Auckland')
    expect(auckland?.day).toBe('12')
    expect(words(auckland?.line)).toBe('12:00')
  })

  it('shows a date without a time as a date only', () => {
    const dates = eventDates('2027-03-12', undefined, 'en-GB', 'Pacific/Auckland')
    expect(dates).toEqual({ month: 'Mar', day: '12', full: '12 March 2027', line: null })
  })

  it('shows a span inside one month on the tile, and one across months in the line', () => {
    const march = eventDates('2027-03-12', '2027-03-14')
    expect(march?.day).toBe('12–14')
    expect(words(march?.full)).toBe('12–14 March 2027')
    expect(march?.line).toBeNull()
    const across = eventDates('2027-03-30', '2027-04-02')
    expect(across?.month).toBe('Mar')
    expect(across?.day).toBe('30')
    expect(words(across?.line)).toBe('30 March–2 April 2027')
    expect(words(across?.full)).toBe('30 March–2 April 2027')
  })

  it('leaves out an end before the start, and gives null for a start that is not a date', () => {
    expect(eventDates('2027-03-12', '2027-03-10')?.day).toBe('12')
    expect(eventDates('next spring', undefined)).toBeNull()
  })

  it('follows the locale', () => {
    const dates = eventDates('2027-03-12T10:00', undefined, 'en-US')
    expect(dates?.month).toBe('Mar')
    expect(words(dates?.full)).toBe('March 12, 2027 at 10:00 AM')
  })
})

describe('the machine’s own zone', () => {
  const saved = process.env.TZ
  afterEach(() => {
    if (saved === undefined) delete process.env.TZ
    else process.env.TZ = saved
  })

  it('never moves a day, at UTC+14 or UTC−11', () => {
    for (const zone of ['Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
      process.env.TZ = zone
      expect(longDate('2026-11-30')).toBe('30 November 2026')
      expect(eventDates('2027-03-12', '2027-03-14')?.day).toBe('12–14')
      expect(eventDates('2027-03-12T22:30:00Z', undefined, 'en-GB', 'Pacific/Auckland')?.day).toBe('13')
    }
  })
})

describe('dateTimeText', () => {
  it('shows a date alone, or a date and time in the venue’s zone', () => {
    expect(dateTimeText('2027-03-12')).toBe('12 March 2027')
    expect(dateTimeText('2027-03-12T14:05:00Z')).toBe('12 March 2027 at 14:05')
    expect(dateTimeText('2027-03-12T14:05:00Z', 'en-GB', 'Europe/Tallinn')).toBe('12 March 2027 at 16:05')
    // a time without an offset is the venue's own, as written
    expect(dateTimeText('2027-03-12T14:05', 'en-GB', 'Europe/Tallinn')).toBe('12 March 2027 at 14:05')
    expect(dateTimeText('soon')).toBe('soon')
  })
})
