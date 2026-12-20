import { act, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { EventItem } from '../site/EventList.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { EventCalendar } from './EventCalendar.js'

const events: EventItem[] = [
  { id: 'a', title: 'Wheel throwing', start: '2027-03-12T10:00', end: '2027-03-12T13:00' },
  { id: 'b', title: 'Glaze night', start: '2027-03-12T18:00', end: '2027-03-12T21:00' },
  { id: 'c', title: 'Open studio', start: '2027-03-14T11:00' },
  { id: 'd', title: 'Spring fair', start: '2027-03-20', end: '2027-03-22', place: 'Telliskivi, Tallinn' },
  { id: 'e', title: 'Kiln talk', start: '2027-04-03T17:00' },
]

const words = (text: string | null | undefined) => text?.replace(/\s+/g, ' ').trim()

const description = (container: HTMLElement) => {
  const id = container.querySelector('[data-slot="calendar"]')?.getAttribute('aria-describedby') ?? ''
  return words(document.getElementById(id)?.textContent)
}

const caption = (container: HTMLElement) =>
  words(container.querySelector('[data-slot="event-calendar-day"] [aria-live]')?.textContent)

afterEach(() => vi.restoreAllMocks())

describe('EventCalendar', () => {
  it('marks each day with events, a long event on each of its days, and picks the first from today', async () => {
    const { container } = render(
      <EventCalendar events={events} timeZone="Europe/Tallinn" today="2027-03-10" />,
    )
    expect(screen.getByRole('grid')).toHaveAccessibleName(/March 2027/)
    const marked = [...container.querySelectorAll('[data-slot="calendar-cell"]')]
      .filter((cell) => cell.querySelector('span[aria-hidden="true"]'))
      .map((cell) => cell.textContent)
    expect(marked).toEqual(['12', '14', '20', '21', '22'])
    expect(screen.getByRole('button', { name: /12 March 2027/ })).toHaveAttribute('data-selected')
    expect(caption(container)).toBe('Friday 12 March · , 2 events')
    const list = container.querySelector('[data-slot="event-list"]') as HTMLElement
    expect(
      within(list)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Wheel throwing', 'Glaze night'])
    expect(description(container)).toBe(
      'Days with events: 12 March, 2 events; 14 March, 1 event; 20 March, 1 event; 21 March, 1 event; 22 March, 1 event',
    )
    await expectNoAxeViolations(container)
  })

  it('lists a picked day’s events, and says when a day has none', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <EventCalendar events={events} timeZone="Europe/Tallinn" today="2027-03-10" />,
    )
    await user.click(screen.getByRole('button', { name: /21 March 2027/ }))
    expect(caption(container)).toBe('Sunday 21 March · , 1 event')
    expect(within(container).getByRole('heading', { name: 'Spring fair' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /13 March 2027/ }))
    expect(caption(container)).toBe('Saturday 13 March')
    expect(screen.getByText('Nothing on this day')).toBeInTheDocument()
  })

  it('describes the month on screen after moving to the next', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <EventCalendar events={events} timeZone="Europe/Tallinn" today="2027-03-10" />,
    )
    // React Aria adds a hidden second Next for touch screen readers
    await user.click(screen.getAllByRole('button', { name: 'Next' })[0]!)
    expect(screen.getByRole('grid')).toHaveAccessibleName(/April 2027/)
    expect(description(container)).toBe('Days with events: 3 April, 1 event')
  })

  it('skips past events at the start, and starts in defaultMonth when given', () => {
    const later = render(<EventCalendar events={events} timeZone="Europe/Tallinn" today="2027-03-13" />)
    expect(screen.getByRole('button', { name: /14 March 2027/ })).toHaveAttribute('data-selected')
    later.unmount()
    const { container } = render(
      <EventCalendar
        events={events}
        timeZone="Europe/Tallinn"
        today="2027-03-10"
        defaultMonth="2027-05"
        empty="Nothing this month"
      />,
    )
    expect(screen.getByRole('grid')).toHaveAccessibleName(/May 2027/)
    expect(screen.getByText('Nothing this month')).toBeInTheDocument()
    expect(description(container)).toBe('No events this month')
  })

  it('marks moments on the venue’s day, not UTC’s', () => {
    const late: EventItem = { id: 'z', title: 'Night swim', start: '2027-03-12T22:30:00Z' }
    render(<EventCalendar events={[late]} timeZone="Pacific/Auckland" today="2027-03-01" />)
    expect(screen.getByRole('button', { name: /13 March 2027/ })).toHaveAttribute('data-selected')
  })

  it('renders a still month with its dots on the server, then hydrates without a mismatch', async () => {
    const ui = <EventCalendar events={events} timeZone="Europe/Tallinn" today="2027-03-10" />
    const before = process.env.TZ
    process.env.TZ = 'Pacific/Auckland'
    const html = renderToString(ui)
    process.env.TZ = 'UTC'
    expect(html).toContain('data-preview')
    expect(html).not.toContain('role="grid"')
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.append(container)
    expect(container.querySelectorAll('[data-preview] span[aria-hidden="true"].rounded-full')).toHaveLength(5)
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const recoverable = vi.fn()
    await act(async () => {
      hydrateRoot(container, ui, { onRecoverableError: recoverable })
    })
    expect(errors).not.toHaveBeenCalled()
    expect(recoverable).not.toHaveBeenCalled()
    expect(within(container).getByRole('grid')).toBeInTheDocument()
    process.env.TZ = before
    container.remove()
  })
})
