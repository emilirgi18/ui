import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { AddToCalendar } from './AddToCalendar.js'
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
