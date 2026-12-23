import { describe, expect, it } from 'vitest'
import { dayText } from './iso-dates.js'

describe('dayText', () => {
  it('gives the day alone, an instant read in the visitor’s zone', () => {
    expect(dayText('2027-03-12')).toBe('12 March 2027')
    expect(dayText('2027-03-12T14:05:00Z')).toBe('12 March 2027')
    // 22:30 UTC is already the 13th in Tallinn
    expect(dayText('2027-03-12T22:30:00Z', 'en-GB', 'Europe/Tallinn')).toBe('13 March 2027')
    expect(dayText('2027-03-12T22:30', 'en-GB', 'Europe/Tallinn')).toBe('12 March 2027')
    expect(dayText('2027-03-12', 'de-DE')).toBe('12. März 2027')
  })

  it('shows a value that isn’t a date as written', () => {
    expect(dayText('next week')).toBe('next week')
    expect(dayText('2027-13-40')).toBe('2027-13-40')
  })
})
