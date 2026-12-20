/*
  Calendar files and calendar links for one event (ADR-017 §4). Pure functions, no React: the app's
  own route can serve `toIcs(event)` as text/calendar, and AddToCalendar uses the same text.
*/
import { safeHref } from '../lib/safe-href.js'
import { instantOf } from './dates.js'

export type CalendarEvent = {
  title: string
  /**
   * '2027-04-17T10:00' on the venue's clock (with `timeZone`), a moment with Z or an offset, or a
   * date alone ('2027-04-17') for an all-day event.
   */
  start: string
  /** Left out: an hour after a timed start, the same day for an all-day one. */
  end?: string
  /** The venue's zone (IANA). Default 'UTC'. */
  timeZone?: string
  place?: string
  description?: string
  /** The event's page (http, https or a path). */
  url?: string
  /** A stable id, so a second download updates the event rather than adding it twice. */
  uid?: string
}

const HOUR = 3_600_000
const DAY = 24 * HOUR

type Span = { start: Date; end: Date; allDay: boolean }

/** The event's start and end as UTC moments; null when `start` is not a date. */
export function eventSpan(event: CalendarEvent): Span | null {
  const tz = event.timeZone ?? 'UTC'
  const start = instantOf(event.start, tz)
  if (!start) return null
  const end = event.end ? instantOf(event.end, tz) : null
  if (start.allDay) {
    // an all-day end in a calendar file is the day after the last day
    const last = end?.allDay && end.at >= start.at ? end.at : start.at
    return { start: start.at, end: new Date(last.getTime() + DAY), allDay: true }
  }
  const to = end && !end.allDay && end.at > start.at ? end.at : new Date(start.at.getTime() + HOUR)
  return { start: start.at, end: to, allDay: false }
}

const compact = (d: Date, allDay: boolean) =>
  allDay ? d.toISOString().slice(0, 10).replaceAll('-', '') : d.toISOString().replace(/[-:]|\.\d{3}/g, '')

/**
 * RFC 5545 text: backslash, semicolon, comma and every kind of line break escaped, other control
 * characters dropped, so a title from someone else's hands can't start a line of its own.
 */
const text = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/(?!\t)\p{Cc}/gu, '')

/** Lines longer than 75 octets folded (RFC 5545 §3.1), never inside a character. */
function fold(line: string): string {
  const encoder = new TextEncoder()
  const parts: string[] = []
  let current = ''
  let size = 0
  for (const ch of line) {
    const n = encoder.encode(ch).length
    const limit = parts.length ? 74 : 75
    if (size + n > limit) {
      parts.push(current)
      current = ''
      size = 0
    }
    current += ch
    size += n
  }
  parts.push(current)
  return parts.join('\r\n ')
}

/** A link worth keeping: http(s) or a path, never a script, nothing that could break the line. */
const usableUrl = (url: string | undefined) =>
  url && /^(https?:\/\/|\/)/i.test(url) && !/[\s\p{Cc}]/u.test(url) && safeHref(url) === url ? url : undefined

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'event'

/**
 * One event as an iCalendar file (RFC 5545): times in UTC, an all-day event by date, text escaped and
 * long lines folded, CRLF line ends. DTSTAMP is the event's start, so the same event always gives
 * the same file (and the server's HTML and the browser's agree).
 */
export function toIcs(event: CalendarEvent): string {
  const span = eventSpan(event)
  if (!span) return ''
  const when = (name: string, d: Date) =>
    span.allDay ? `${name};VALUE=DATE:${compact(d, true)}` : `${name}:${compact(d, false)}`
  const url = usableUrl(event.url)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//emilirgi//ui//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${text(event.uid ?? `${compact(span.start, span.allDay)}-${slug(event.title)}`)}`,
    `DTSTAMP:${compact(span.start, false)}`,
    when('DTSTART', span.start),
    when('DTEND', span.end),
    `SUMMARY:${text(event.title)}`,
    event.place ? `LOCATION:${text(event.place)}` : null,
    event.description ? `DESCRIPTION:${text(event.description)}` : null,
    url ? `URL:${url}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter((l): l is string => l !== null)
  return lines.map(fold).join('\r\n') + '\r\n'
}

/** A Google Calendar page that opens with the event filled in. */
export function googleCalendarUrl(event: CalendarEvent): string | null {
  const span = eventSpan(event)
  if (!span) return null
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${compact(span.start, span.allDay)}/${compact(span.end, span.allDay)}`,
  })
  if (event.place) params.set('location', event.place)
  const details = [event.description, usableUrl(event.url)].filter(Boolean).join('\n\n')
  if (details) params.set('details', details)
  if (event.timeZone && !span.allDay) params.set('ctz', event.timeZone)
  return `https://calendar.google.com/calendar/render?${params}`
}

/** An Outlook.com page that opens with the event filled in. */
export function outlookComUrl(event: CalendarEvent): string | null {
  const span = eventSpan(event)
  if (!span) return null
  const iso = (d: Date) =>
    span.allDay ? d.toISOString().slice(0, 10) : d.toISOString().replace(/\.\d{3}Z$/, 'Z')
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: event.title,
    startdt: iso(span.start),
    enddt: iso(span.end),
  })
  if (span.allDay) params.set('allday', 'true')
  if (event.place) params.set('location', event.place)
  const body = [event.description, usableUrl(event.url)].filter(Boolean).join('\n\n')
  if (body) params.set('body', body)
  return `https://outlook.live.com/calendar/0/action/compose?${params}`
}

/** The file as a link that needs no server: data:text/calendar. */
export const icsDataUrl = (event: CalendarEvent) =>
  `data:text/calendar;charset=utf-8,${encodeURIComponent(toIcs(event))}`

/** A file name from the title: 'spring-market.ics'. */
export const icsFileName = (event: CalendarEvent) => `${slug(event.title)}.ics`
