import { render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { AddToCalendar } from './AddToCalendar.js'
import { EventHeader } from './EventHeader.js'
import { toIcs, type CalendarEvent } from './ics.js'

const market: CalendarEvent = {
  title: 'Spring market',
  start: '2027-04-17T10:00',
  end: '2027-04-17T16:00',
  timeZone: 'Europe/Berlin',
  place: 'Market hall, Altstadt',
  url: 'https://market.example/spring',
}

describe('AddToCalendar', () => {
  it('folds four calendar links under one button, closed at first', async () => {
    const { container } = render(<AddToCalendar event={market} />)
    const details = container.querySelector('details')
    expect(details).not.toHaveAttribute('open')
    expect(container.querySelector('summary')).toHaveTextContent('Add to calendar')
    const names = [...container.querySelectorAll('a')].map((a) => a.textContent)
    expect(names).toEqual([
      'Apple Calendar',
      'Google Calendar, opens in a new tab',
      'Outlook',
      'Outlook.com, opens in a new tab',
    ])
    await user().click(screen.getByText('Add to calendar'))
    expect(details).toHaveAttribute('open')
    await expectNoAxeViolations(container)
  })

  it('builds the file into the page when the app has no .ics route', async () => {
    render(<AddToCalendar event={market} />)
    await user().click(screen.getByText('Add to calendar'))
    for (const name of ['Apple Calendar', 'Outlook']) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('download', 'spring-market.ics')
      const href = link.getAttribute('href') ?? ''
      expect(href.startsWith('data:text/calendar;charset=utf-8,')).toBe(true)
      expect(decodeURIComponent(href.slice(href.indexOf(',') + 1))).toBe(toIcs(market))
    }
  })

  it('links to the app’s .ics route when given, without download', async () => {
    render(<AddToCalendar event={market} icsUrl="/events/spring-market.ics" />)
    await user().click(screen.getByText('Add to calendar'))
    const apple = screen.getByRole('link', { name: 'Apple Calendar' })
    expect(apple).toHaveAttribute('href', '/events/spring-market.ics')
    expect(apple).not.toHaveAttribute('download')
  })

  it('opens Google Calendar and Outlook.com in a new tab, safely', async () => {
    render(<AddToCalendar event={market} />)
    await user().click(screen.getByText('Add to calendar'))
    for (const name of [/^Google Calendar/, /^Outlook\.com/]) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
    expect(screen.getByRole('link', { name: /^Google Calendar/ }).getAttribute('href')).toContain(
      'dates=20270417T080000Z%2F20270417T140000Z',
    )
  })

  it('takes its words as props', async () => {
    render(
      <AddToCalendar
        event={market}
        label="Im Kalender speichern"
        labels={{ apple: 'Apple Kalender', google: 'Google Kalender' }}
        newTabLabel="öffnet in neuem Tab"
      />,
    )
    await user().click(screen.getByText('Im Kalender speichern'))
    expect(screen.getByRole('link', { name: 'Apple Kalender' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Google Kalender, öffnet in neuem Tab' })).toBeInTheDocument()
  })

  it('never writes a script URL, and shows nothing for a start that is not a date', () => {
    const { container, rerender } = render(<AddToCalendar event={market} icsUrl="javascript:alert(1)" />)
    for (const a of container.querySelectorAll('a')) expect(a.getAttribute('href')).not.toContain('alert')
    rerender(<AddToCalendar event={{ ...market, start: 'next Saturday' }} />)
    expect(container).toBeEmptyDOMElement()
  })
})

const user = () => userEvent.setup()

// ICU's range dashes come with thin or no spaces, by version: compare words
const words = (text: string | null | undefined) => text?.replace(/\s+/g, ' ').replace(/ ?– ?/g, '–')

describe('EventHeader', () => {
  afterEach(() => vi.restoreAllMocks())

  const header = (
    <EventHeader
      title="Spring market"
      lead="Forty makers in the old tram depot."
      start="2027-04-17T10:00"
      end="2027-04-17T17:00"
      timeZone="Europe/Tallinn"
      place="Telliskivi, Tallinn"
      status="Free entry"
      action={{ label: 'Get a free ticket', href: '#tickets' }}
      calendar={{ icsUrl: '/events/spring-market.ics' }}
    />
  )

  it('the h1 names the section; the date and time on the venue’s clock, the place, status and actions', async () => {
    const { container } = render(header)
    const section = container.querySelector('section')!
    expect(section).toHaveAttribute('aria-labelledby', 'event-title')
    expect(screen.getByRole('heading', { level: 1, name: 'Spring market' })).toHaveAttribute(
      'id',
      'event-title',
    )
    expect(screen.getByText('Forty makers in the old tram depot.')).toBeInTheDocument()
    const time = section.querySelector('time')!
    expect(time).toHaveAttribute('dateTime', '2027-04-17T10:00')
    expect(words(time.textContent)).toBe('17 April 2027, 10:00–17:00')
    expect(screen.getByText('Telliskivi, Tallinn')).toBeInTheDocument()
    expect(screen.getByText('Free entry')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Get a free ticket' })).toHaveAttribute('href', '#tickets')
    const calendar = within(section).getByText('Add to calendar').closest('details')!
    expect(calendar.querySelector('a')).toHaveAttribute('href', '/events/spring-market.ics')
    expect(section).toHaveAttribute('data-cover', 'none')
    await expectNoAxeViolations(container)
  })

  it('writes the event’s title and place into the calendar file', () => {
    const { container } = render(
      <EventHeader
        title="Spring market"
        start="2027-04-17T10:00"
        timeZone="Europe/Tallinn"
        place="Telliskivi, Tallinn"
      />,
    )
    const href = container.querySelector('details a')?.getAttribute('href') ?? ''
    const ics = decodeURIComponent(href.slice(href.indexOf(',') + 1))
    expect(ics).toContain('SUMMARY:Spring market')
    expect(ics).toContain('LOCATION:Telliskivi\\, Tallinn')
    expect(ics).toContain('DTSTART:20270417T070000Z')
  })

  it('leaves out Add to calendar with calendar={false}, or a title that isn’t text without calendar.title', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container, rerender } = render(
      <EventHeader
        title="Spring market"
        start="2027-04-17T10:00"
        timeZone="Europe/Tallinn"
        calendar={false}
      />,
    )
    expect(container.querySelector('details')).toBeNull()
    rerender(
      <EventHeader
        title={
          <>
            Spring <em>market</em>
          </>
        }
        start="2027-04-17T10:00"
        timeZone="Europe/Tallinn"
      />,
    )
    expect(container.querySelector('details')).toBeNull()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('calendar.title'))
    rerender(
      <EventHeader
        title={
          <>
            Spring <em>market</em>
          </>
        }
        start="2027-04-17T10:00"
        timeZone="Europe/Tallinn"
        calendar={{ title: 'Spring market' }}
      />,
    )
    expect(container.querySelector('details')).not.toBeNull()
  })

  it('shows a start it can’t read as written', () => {
    render(<EventHeader title="Spring market" start="Every Saturday in April" timeZone="Europe/Tallinn" />)
    expect(screen.getByText('Every Saturday in April')).toBeInTheDocument()
  })

  it('renders on the server without the zone note or any inline style', () => {
    const html = renderToString(header)
    expect(html).not.toContain('zone-note')
    expect(html).not.toMatch(/ style="/)
    expect(html).toContain('<h1')
  })
})
