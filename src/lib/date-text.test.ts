import { describe, expect, it } from 'vitest'
import { DateText, plainSpaces } from './date-text.js'

const ODD = /[\u2009\u202f]/

describe('DateText', () => {
  it('writes plain spaces where ICU writes narrow and thin ones', () => {
    const time = new DateText('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })
    const at = Date.UTC(2027, 5, 7, 15, 30)
    expect(time.format(at)).toBe('3:30 PM')
    expect(time.formatToParts(at).some((p) => ODD.test(p.value))).toBe(false)
    const month = new DateText('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    expect(month.formatRange(Date.UTC(2027, 5, 1), Date.UTC(2027, 6, 31))).toBe('June – July 2027')
    const day = new DateText('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    expect(day.formatRange(Date.UTC(2027, 5, 7), Date.UTC(2027, 5, 8))).toBe('7 – 8 June 2027')
  })

  it('is still an Intl.DateTimeFormat, with its options', () => {
    const f = new DateText('en-GB', { weekday: 'long', timeZone: 'UTC' })
    expect(f).toBeInstanceOf(Intl.DateTimeFormat)
    expect(f.resolvedOptions().timeZone).toBe('UTC')
    expect(f.format(Date.UTC(2024, 0, 1))).toBe('Monday')
  })

  it('leaves other spaces alone', () => {
    expect(plainSpaces('9\u202fAM\u2009–\u20095\u202fPM')).toBe('9 AM – 5 PM')
    expect(plainSpaces('12 kB')).toBe('12 kB')
  })
})
