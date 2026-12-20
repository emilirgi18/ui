import { act, render, screen, within } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Schedule, type ScheduleSession, type ScheduleTrack } from './Schedule.js'
import { ZoneNote, sameClock } from './ZoneNote.js'

// ICU's range dashes come with thin or no spaces, by version: compare words
const words = (text: string | null | undefined) => text?.replace(/\s+/g, ' ').replace(/ ?– ?/g, '–')

const tracks: ScheduleTrack[] = [
  { id: 'hall', name: 'Main hall' },
  { id: 'studio', name: 'Studio' },
]

const sessions: ScheduleSession[] = [
  { id: 'open', title: 'Welcome', start: '2027-04-17T09:30', end: '2027-04-17T10:00', track: 'all' },
  {
    id: 'type',
    title: 'Type on screens',
    start: '2027-04-17T10:00',
    end: '2027-04-17T11:00',
    track: 'hall',
    speakers: 'Mari Tamm',
    href: '/talks/type',
  },
  { id: 'clay', title: 'Clay at home', start: '2027-04-17T10:00', end: '2027-04-17T11:30', track: 'studio' },
  {
    id: 'lunch',
    title: 'Lunch',
    start: '2027-04-17T12:00',
    end: '2027-04-17T13:00',
    track: 'all',
    room: 'Courtyard',
  },
  { id: 'walk', title: 'Old town walk', start: '2027-04-18T10:00', end: '2027-04-18T12:00', track: 'hall' },
]

let zone: string | undefined
beforeEach(() => {
  zone = process.env.TZ
  process.env.TZ = 'Europe/Tallinn'
})
afterEach(() => {
  process.env.TZ = zone
  vi.restoreAllMocks()
})

const dayGrids = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-slot="schedule-day"]')] as HTMLElement[]

const sessionOf = (container: HTMLElement, title: string) =>
  within(container).getByText(title).closest('[data-slot="schedule-session"]') as HTMLElement

describe('Schedule', () => {
  it('a heading per day; each session its time, title, speakers and room, in start order', async () => {
    const { container } = render(<Schedule sessions={sessions} tracks={tracks} timeZone="Europe/Tallinn" />)
    const days = screen.getAllByRole('heading', { level: 3 })
    expect(days.map((d) => d.textContent)).toEqual(['Saturday 17 April', 'Sunday 18 April'])
    expect(days[0]?.querySelector('time')).toHaveAttribute('dateTime', '2027-04-17')
    const titles = screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent)
    expect(titles).toEqual(['Welcome', 'Type on screens', 'Clay at home', 'Lunch', 'Old town walk'])
    const type = sessionOf(container, 'Type on screens')
    expect(words(type.firstElementChild?.textContent)).toBe('10:00–11:00')
    expect(within(type).getByRole('link', { name: 'Type on screens' })).toHaveAttribute('href', '/talks/type')
    expect(within(type).getByText('Mari Tamm')).toBeInTheDocument()
    expect(within(type).getByText('Main hall')).toBeInTheDocument()
    expect(within(sessionOf(container, 'Lunch')).getByText('Courtyard')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('places each session on its day’s grid by attributes, never inline styles', () => {
    const { container } = render(<Schedule sessions={sessions} tracks={tracks} timeZone="Europe/Tallinn" />)
    const [saturday] = dayGrids(container)
    expect(saturday).toHaveAttribute('data-tracks', '2')
    expect(container.querySelector('[style]')).toBeNull()
    // times 09:30, 10:00, 11:00, 11:30, 12:00, 13:00 are lines 2 to 7; line 1 holds the track names
    const place = (title: string) => {
      const s = sessionOf(container, title)
      return [s.dataset.rowStart, s.dataset.rowEnd, s.dataset.track]
    }
    expect(place('Welcome')).toEqual(['2', '3', 'all'])
    expect(place('Type on screens')).toEqual(['3', '4', '2'])
    expect(place('Clay at home')).toEqual(['3', '5', '3'])
    expect(place('Lunch')).toEqual(['6', '7', 'all'])
    const heads = [...saturday!.querySelectorAll('[data-row-start="1"]')]
    expect(heads.map((h) => h.textContent)).toEqual(['Main hall', 'Studio'])
    for (const head of heads) expect(head).toHaveAttribute('aria-hidden', 'true')
    const times = [...saturday!.querySelectorAll('[data-track="1"]')].map((t) => t.textContent)
    expect(times).toEqual(['09:30', '10:00', '11:00', '11:30', '12:00', '13:00'])
  })

  it('shows a day as the list when two sessions clash in one track, with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const clash: ScheduleSession = {
      id: 'clash',
      title: 'Late start',
      start: '2027-04-17T10:30',
      end: '2027-04-17T11:15',
      track: 'hall',
    }
    const { container } = render(
      <Schedule sessions={[...sessions, clash]} tracks={tracks} timeZone="Europe/Tallinn" />,
    )
    const [saturday, sunday] = dayGrids(container)
    expect(saturday).not.toHaveAttribute('data-tracks')
    expect(sessionOf(container, 'Late start')).not.toHaveAttribute('data-row-start')
    expect(sunday).toHaveAttribute('data-tracks', '2')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"type" and "clash" overlap'))
  })

  it('shows the list without tracks, past 6 tracks or past 48 times a day', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const none = render(<Schedule sessions={sessions} timeZone="Europe/Tallinn" />)
    expect(dayGrids(none.container).some((d) => d.hasAttribute('data-tracks'))).toBe(false)
    none.unmount()
    const seven = Array.from({ length: 7 }, (_, n) => ({ id: `t${n}`, name: `Room ${n + 1}` }))
    const wide = render(
      <Schedule sessions={sessions} tracks={[...tracks, ...seven]} timeZone="Europe/Tallinn" />,
    )
    expect(dayGrids(wide.container).some((d) => d.hasAttribute('data-tracks'))).toBe(false)
    wide.unmount()
    const short = Array.from({ length: 25 }, (_, n): ScheduleSession => {
      const at = (m: number) =>
        `2027-04-17T${String(8 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
      return { id: `s${n}`, title: `Talk ${n}`, start: at(n * 25), end: at(n * 25 + 20), track: 'hall' }
    })
    const long = render(<Schedule sessions={short} tracks={tracks} timeZone="Europe/Tallinn" />)
    expect(dayGrids(long.container)[0]).not.toHaveAttribute('data-tracks')
  })

  it('shows moments in the venue’s zone and leaves out a session whose start is not a date', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(
      <Schedule
        sessions={[
          { id: 'z', title: 'Online keynote', start: '2027-04-17T07:00Z', end: '2027-04-17T08:00Z' },
          { id: 'x', title: 'Someday', start: 'soon', end: 'later' },
        ]}
        timeZone="Europe/Tallinn"
      />,
    )
    expect(words(sessionOf(container, 'Online keynote').firstElementChild?.textContent)).toBe('10:00–11:00')
    expect(screen.queryByText('Someday')).toBeNull()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"x"'))
  })

  it('renders on the server without the zone note, and hydrates without a mismatch', async () => {
    const ui = <Schedule sessions={sessions} tracks={tracks} timeZone="Europe/Tallinn" />
    process.env.TZ = 'America/New_York'
    const html = renderToString(ui)
    expect(html).not.toContain('zone-note')
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.append(container)
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const recoverable = vi.fn()
    await act(async () => {
      hydrateRoot(container, ui, { onRecoverableError: recoverable })
    })
    expect(errors).not.toHaveBeenCalled()
    expect(recoverable).not.toHaveBeenCalled()
    expect(within(container).getByText('Times are Tallinn time')).toBeInTheDocument()
    container.remove()
  })
})

describe('ZoneNote', () => {
  it('names the venue’s city for a visitor on another clock, and nothing on the same clock', () => {
    process.env.TZ = 'America/New_York'
    const { rerender, container } = render(<ZoneNote timeZone="America/Argentina/Buenos_Aires" />)
    expect(screen.getByText('Times are Buenos Aires time')).toBeInTheDocument()
    rerender(<ZoneNote timeZone="America/Toronto" />)
    expect(container).toBeEmptyDOMElement()
    rerender(<ZoneNote timeZone="Europe/Paris" label="Heures de {city}" />)
    expect(screen.getByText('Heures de Paris')).toBeInTheDocument()
  })

  it('counts two zones with the same clock all year as the same', () => {
    expect(sameClock('Europe/Helsinki', 'Europe/Tallinn')).toBe(true)
    expect(sameClock('Europe/London', 'Europe/Lisbon')).toBe(true)
    expect(sameClock('Europe/London', 'Africa/Abidjan')).toBe(false)
    expect(sameClock('Europe/Tallinn', 'Not/AZone')).toBe(false)
  })
})
