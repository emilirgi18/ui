import { describe, expect, it } from 'vitest'
import {
  addDays,
  dayRows,
  statusAt,
  upcomingSpecial,
  weekdayOf,
  zonedNow,
  type Week,
} from './opening-hours.js'

const week: Week = {
  mon: [['08:00', '18:00']],
  tue: [['08:00', '18:00']],
  wed: [['08:00', '18:00']],
  thu: [['08:00', '18:00']],
  fri: [
    ['08:00', '12:00'],
    ['18:00', '02:00'],
  ],
  sat: [['10:00', '16:00']],
  sun: 'closed',
}
const TALLINN = 'Europe/Tallinn' // UTC+2 in winter, +3 in summer
// Monday 14 December 2026 in Tallinn
const at = (iso: string) => new Date(iso)

describe('hours', () => {
  it('lists the week from its first day, closed days with no ranges', () => {
    expect(dayRows(week).map((r) => r.day)).toEqual(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])
    const fromSunday = dayRows({ mon: [['09:00', '17:00']] }, 'sun')
    expect(fromSunday[0]).toEqual({ day: 'sun', ranges: [] })
    expect(fromSunday[1]).toEqual({ day: 'mon', ranges: [['09:00', '17:00']] })
  })

  it('does calendar sums without a time zone', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(weekdayOf('2026-12-14')).toBe('mon')
  })

  it('reads the clock in the venue’s zone, summer time included', () => {
    expect(zonedNow(at('2026-12-14T05:30:00Z'), TALLINN)).toEqual({
      date: '2026-12-14',
      day: 'mon',
      minutes: 450,
    })
    expect(zonedNow(at('2026-07-01T05:30:00Z'), TALLINN).minutes).toBe(8 * 60 + 30)
    expect(zonedNow(at('2026-12-13T22:30:00Z'), TALLINN).date).toBe('2026-12-14')
  })

  it('says open until closing, or when it opens next', () => {
    expect(statusAt(at('2026-12-14T05:30:00Z'), week, [], TALLINN)).toEqual({
      open: false,
      opensAt: { time: '08:00', inDays: 0, day: 'mon' },
    })
    expect(statusAt(at('2026-12-14T08:00:00Z'), week, [], TALLINN)).toEqual({ open: true, closesAt: '18:00' })
    expect(statusAt(at('2026-12-14T16:00:00Z'), week, [], TALLINN)).toEqual({
      open: false,
      opensAt: { time: '08:00', inDays: 1, day: 'tue' },
    })
    // Saturday after closing: Sunday is closed, so Monday
    expect(statusAt(at('2026-12-19T15:00:00Z'), week, [], TALLINN)).toEqual({
      open: false,
      opensAt: { time: '08:00', inDays: 2, day: 'mon' },
    })
  })

  it('handles a range past midnight and a second range in a day', () => {
    // Friday 13:00: between the two ranges
    expect(statusAt(at('2026-12-18T11:00:00Z'), week, [], TALLINN)).toEqual({
      open: false,
      opensAt: { time: '18:00', inDays: 0, day: 'fri' },
    })
    expect(statusAt(at('2026-12-18T21:00:00Z'), week, [], TALLINN)).toEqual({ open: true, closesAt: '02:00' })
    // Saturday 01:30, still Friday's night
    expect(statusAt(at('2026-12-18T23:30:00Z'), week, [], TALLINN)).toEqual({ open: true, closesAt: '02:00' })
    // Saturday 02:00, closed until 10:00
    expect(statusAt(at('2026-12-19T00:00:00Z'), week, [], TALLINN)).toEqual({
      open: false,
      opensAt: { time: '10:00', inDays: 0, day: 'sat' },
    })
  })

  it('lets a special day replace the week', () => {
    const special = [
      { date: '2026-12-24', hours: [['08:00', '14:00']] as [string, string][], label: 'Christmas Eve' },
      { date: '2026-12-25', hours: 'closed' as const },
    ]
    // Thursday 24 December, 15:00: closed early, Friday 25 closed, Saturday 10:00
    expect(statusAt(at('2026-12-24T13:00:00Z'), week, special, TALLINN)).toEqual({
      open: false,
      opensAt: { time: '10:00', inDays: 2, day: 'sat' },
    })
    expect(upcomingSpecial(special, '2026-11-24').map((s) => s.date)).toEqual(['2026-12-24'])
    expect(upcomingSpecial(special, '2026-12-25').map((s) => s.date)).toEqual(['2026-12-25'])
    expect(upcomingSpecial(special, '2026-12-26')).toEqual([])
  })

  it('works in the venue’s zone, not the visitor’s, and gives up on an unknown zone', () => {
    const instant = at('2026-12-14T16:30:00Z') // 18:30 in Tallinn, 11:30 in New York
    expect(statusAt(instant, week, [], TALLINN)?.open).toBe(false)
    expect(statusAt(instant, week, [], 'America/New_York')).toEqual({ open: true, closesAt: '18:00' })
    expect(statusAt(instant, week, [], 'Mars/Olympus')).toBeNull()
  })
})
