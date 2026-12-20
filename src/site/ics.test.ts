import { describe, expect, it } from 'vitest'
import { instantOf } from './dates.js'
import {
  eventSpan,
  googleCalendarUrl,
  icsDataUrl,
  icsFileName,
  outlookComUrl,
  toIcs,
  type CalendarEvent,
} from './ics.js'

const market: CalendarEvent = {
  title: 'Spring market',
  start: '2027-04-17T10:00',
  end: '2027-04-17T16:00',
  timeZone: 'Europe/Berlin',
  place: 'Market hall, Altstadt',
  url: 'https://market.example/spring',
}

const lines = (ics: string) => ics.split('\r\n')
const field = (ics: string, name: string) => lines(ics).find((l) => l.startsWith(name))

describe('instantOf', () => {
  it('turns the venue’s wall time into the moment, across a summer-time change', () => {
    // Berlin moves from +01:00 to +02:00 at 02:00 on 28 March 2027
    expect(instantOf('2027-03-28T01:30', 'Europe/Berlin')?.at.toISOString()).toBe('2027-03-28T00:30:00.000Z')
    expect(instantOf('2027-03-28T03:30', 'Europe/Berlin')?.at.toISOString()).toBe('2027-03-28T01:30:00.000Z')
    expect(instantOf('2027-01-15T10:00', 'Pacific/Auckland')?.at.toISOString()).toBe(
      '2027-01-14T21:00:00.000Z',
    )
  })

  it('keeps a value with an offset as the moment it names, and a date alone as all day', () => {
    expect(instantOf('2027-04-17T08:00Z', 'Asia/Tokyo')?.at.toISOString()).toBe('2027-04-17T08:00:00.000Z')
    expect(instantOf('2027-04-17T10:00+02:00')?.at.toISOString()).toBe('2027-04-17T08:00:00.000Z')
    expect(instantOf('2027-04-17')).toEqual({ at: new Date('2027-04-17T00:00:00Z'), allDay: true })
    expect(instantOf('17 April')).toBeNull()
  })
})

describe('toIcs', () => {
  it('writes one event with UTC times and CRLF line ends', () => {
    const ics = toIcs(market)
    expect(ics.endsWith('\r\n')).toBe(true)
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
    expect(lines(ics).slice(0, 3)).toEqual(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//emilirgi//ui//EN'])
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1)
    expect(field(ics, 'DTSTART')).toBe('DTSTART:20270417T080000Z')
    expect(field(ics, 'DTEND')).toBe('DTEND:20270417T140000Z')
    expect(field(ics, 'SUMMARY')).toBe('SUMMARY:Spring market')
    expect(field(ics, 'LOCATION')).toBe('LOCATION:Market hall\\, Altstadt')
    expect(field(ics, 'URL')).toBe('URL:https://market.example/spring')
    expect(field(ics, 'UID')).toBe('UID:20270417T080000Z-spring-market')
  })

  it('gives the same file for the same event, so the server and the browser agree', () => {
    expect(toIcs(market)).toBe(toIcs({ ...market }))
    expect(field(toIcs({ ...market, uid: 'market-2027@market.example' }), 'UID')).toBe(
      'UID:market-2027@market.example',
    )
  })

  it('writes an all-day event by date, its end the day after the last day', () => {
    const ics = toIcs({ title: 'Book fair', start: '2027-04-17', end: '2027-04-18' })
    expect(field(ics, 'DTSTART')).toBe('DTSTART;VALUE=DATE:20270417')
    expect(field(ics, 'DTEND')).toBe('DTEND;VALUE=DATE:20270419')
    expect(field(toIcs({ title: 'Open day', start: '2027-04-17' }), 'DTEND')).toBe(
      'DTEND;VALUE=DATE:20270418',
    )
  })

  it('makes a timed event without an end, or with one before its start, an hour long', () => {
    expect(field(toIcs({ ...market, end: undefined }), 'DTEND')).toBe('DTEND:20270417T090000Z')
    expect(field(toIcs({ ...market, end: '2027-04-17T09:00' }), 'DTEND')).toBe('DTEND:20270417T090000Z')
  })

  it('escapes backslashes, semicolons, commas and line breaks', () => {
    const ics = toIcs({
      ...market,
      title: 'Food; drink, music\nand a \\ stage',
      description: 'Line one\r\nLine two',
    })
    expect(field(ics, 'SUMMARY')).toBe('SUMMARY:Food\\; drink\\, music\\nand a \\\\ stage')
    expect(field(ics, 'DESCRIPTION')).toBe('DESCRIPTION:Line one\\nLine two')
  })

  it('lets no text or link start a line of its own: a lone carriage return, a control character, a line break in a URL', () => {
    const ics = toIcs({
      ...market,
      title: 'Market\rATTACH:https://evil.example/x',
      place: 'Hall\u0000\u001b\u0085 B\tside',
      description: 'One Two',
      url: 'https://shop.example/a\r\nATTACH:https://evil.example/y',
    })
    const all = lines(ics)
    expect(all.filter((l) => l.startsWith('ATTACH'))).toEqual([])
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
    expect(field(ics, 'SUMMARY')).toBe('SUMMARY:Market\\nATTACH:https://evil.example/x')
    expect(field(ics, 'LOCATION')).toBe('LOCATION:Hall B\tside')
    expect(field(ics, 'URL')).toBeUndefined()
    expect(field(toIcs({ ...market, url: 'https://shop.example/a b' }), 'URL')).toBeUndefined()
    expect(all[all.length - 1]).toBe('')
    expect(all[all.length - 2]).toBe('END:VCALENDAR')
  })

  it('folds lines at 75 octets without splitting a character', () => {
    const description = 'Café crème, pâtisserie et thé: '.repeat(8)
    const ics = toIcs({ ...market, description })
    const encoder = new TextEncoder()
    for (const line of lines(ics)) expect(encoder.encode(line).length).toBeLessThanOrEqual(75)
    const unfolded = ics.replace(/\r\n /g, '')
    expect(field(unfolded, 'DESCRIPTION')).toBe(`DESCRIPTION:${description.replace(/,/g, '\\,')}`)
  })

  it('leaves out a link that is not http(s) or a path, and gives nothing for a start that is not a date', () => {
    expect(field(toIcs({ ...market, url: 'javascript:alert(1)' }), 'URL')).toBeUndefined()
    expect(field(toIcs({ ...market, url: 'data:text/html,hi' }), 'URL')).toBeUndefined()
    expect(field(toIcs({ ...market, url: '/events/spring' }), 'URL')).toBe('URL:/events/spring')
    expect(toIcs({ ...market, start: 'next Saturday' })).toBe('')
    expect(eventSpan({ ...market, start: 'next Saturday' })).toBeNull()
  })
})

describe('calendar links', () => {
  it('fills in Google Calendar with UTC times and the venue’s zone', () => {
    const url = new URL(googleCalendarUrl(market) ?? '')
    expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render')
    expect(url.searchParams.get('action')).toBe('TEMPLATE')
    expect(url.searchParams.get('text')).toBe('Spring market')
    expect(url.searchParams.get('dates')).toBe('20270417T080000Z/20270417T140000Z')
    expect(url.searchParams.get('ctz')).toBe('Europe/Berlin')
    expect(url.searchParams.get('location')).toBe('Market hall, Altstadt')
    expect(url.searchParams.get('details')).toBe('https://market.example/spring')
  })

  it('fills in Outlook.com with UTC times, the plus of an offset never left bare', () => {
    const url = new URL(outlookComUrl(market) ?? '')
    expect(url.origin + url.pathname).toBe('https://outlook.live.com/calendar/0/action/compose')
    expect(url.searchParams.get('subject')).toBe('Spring market')
    expect(url.searchParams.get('startdt')).toBe('2027-04-17T08:00:00Z')
    expect(url.searchParams.get('enddt')).toBe('2027-04-17T14:00:00Z')
    expect(url.searchParams.get('allday')).toBeNull()
  })

  it('marks all-day events in both', () => {
    const fair = { title: 'Book fair', start: '2027-04-17', end: '2027-04-18' }
    const google = new URL(googleCalendarUrl(fair) ?? '')
    expect(google.searchParams.get('dates')).toBe('20270417/20270419')
    expect(google.searchParams.get('ctz')).toBeNull()
    const outlook = new URL(outlookComUrl(fair) ?? '')
    expect(outlook.searchParams.get('allday')).toBe('true')
    expect(outlook.searchParams.get('startdt')).toBe('2027-04-17')
  })

  it('gives no link for a start that is not a date', () => {
    expect(googleCalendarUrl({ ...market, start: 'soon' })).toBeNull()
    expect(outlookComUrl({ ...market, start: 'soon' })).toBeNull()
  })

  it('builds the file as a data link and names it from the title', () => {
    const data = icsDataUrl(market)
    expect(data.startsWith('data:text/calendar;charset=utf-8,')).toBe(true)
    expect(decodeURIComponent(data.slice(data.indexOf(',') + 1))).toBe(toIcs(market))
    expect(icsFileName(market)).toBe('spring-market.ics')
    expect(icsFileName({ ...market, title: 'Café Über — night!' })).toBe('cafe-uber-night.ics')
    expect(icsFileName({ ...market, title: '春' })).toBe('event.ics')
  })
})
