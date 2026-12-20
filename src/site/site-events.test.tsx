import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { EventList, type EventItem } from './EventList.js'
import { OpenRoles, type OpenRolesTeam } from './OpenRoles.js'

// ICU's range dashes come with thin or no spaces, by version: compare words
const words = (text: string | null | undefined) => text?.replace(/\s+/g, ' ').replace(/ ?– ?/g, '–')

const rowOf = (container: HTMLElement, index = 0) =>
  container.querySelectorAll('[data-slot="event"]')[index] as HTMLElement

const tileOf = (row: HTMLElement) => row.querySelector('[data-slot="event-date"]') as HTMLElement

describe('EventList', () => {
  const day: EventItem = {
    id: 'w1',
    title: 'Make a board in a day',
    href: '/events/w1',
    start: '2027-03-12T10:00',
    end: '2027-03-12T16:00',
    place: 'Telliskivi, Tallinn',
    status: 'Four places left',
    action: { label: 'Book a place', href: '/events/w1#book' },
  }

  it('a row: the hidden tile, the title, the full date read in its place, the time and place, status, action', async () => {
    const { container } = render(<EventList events={[day]} timeZone="Europe/Tallinn" />)
    const row = rowOf(container)
    const tile = tileOf(row)
    expect(tile).toHaveAttribute('aria-hidden', 'true')
    expect(tile).toHaveTextContent('Mar12')
    expect(within(row).getByRole('heading', { level: 3, name: 'Make a board in a day' })).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: 'Make a board in a day' })).toHaveAttribute(
      'href',
      '/events/w1',
    )
    const time = row.querySelector('time') as HTMLElement
    expect(time).toHaveClass('sr-only')
    expect(time).toHaveAttribute('dateTime', '2027-03-12T10:00')
    expect(words(time.textContent)).toBe('12 March 2027, 10:00–16:00')
    // the visible time repeats the hidden date, so it is hidden from screen readers; the place is not
    expect(words(within(row).getByText(/10:00/, { selector: '[aria-hidden="true"]' }).textContent)).toBe(
      '10:00–16:00',
    )
    expect(within(row).getByText('Telliskivi, Tallinn')).not.toHaveAttribute('aria-hidden')
    expect(within(row).getByText('Four places left')).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: 'Book a place' })).toHaveAttribute('href', '/events/w1#book')
    await expectNoAxeViolations(container)
  })

  it('a course: your own words for when, read in place of the date; a price beside the status', async () => {
    const course: EventItem = {
      id: 'c1',
      title: 'Wheel throwing for beginners',
      start: '2027-03-02T18:00',
      when: 'Tuesdays from 2 March, 6 weeks',
      place: 'Kalamaja, Tallinn',
      status: 'Two places left',
      price: '€180',
    }
    const { container } = render(<EventList events={[course]} timeZone="Europe/Tallinn" />)
    const row = rowOf(container)
    expect(tileOf(row)).toHaveTextContent('Mar2')
    expect(row.querySelector('time')).toBeNull()
    expect(within(row).getByText('Tuesdays from 2 March, 6 weeks')).not.toHaveAttribute('aria-hidden')
    expect(within(row).queryByText(/18:00/)).toBeNull()
    expect(within(row).getByText('€180')).toHaveAttribute('data-slot', 'event-price')
    expect(within(row).getByText('Two places left').parentElement).toContainElement(
      within(row).getByText('€180'),
    )
    await expectNoAxeViolations(container)
  })

  it('a price alone, without a status', () => {
    const { container } = render(
      <EventList events={[{ ...day, status: undefined, price: 'Free' }]} timeZone="Europe/Tallinn" />,
    )
    const price = within(rowOf(container)).getByText('Free')
    expect(price.parentElement?.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it('shows a moment in the venue’s zone, far east and far west of UTC', () => {
    // 22:30 UTC on 12 March is 11:30 on the 13th in Auckland and 14:30 on the 12th in Los Angeles
    const moment: EventItem = { id: 'm', title: 'Online talk', start: '2027-03-12T22:30:00Z' }
    const east = render(<EventList events={[moment]} timeZone="Pacific/Auckland" />)
    expect(tileOf(rowOf(east.container))).toHaveTextContent('Mar13')
    expect(words(east.container.querySelector('time')?.textContent)).toBe('13 March 2027 at 11:30')
    east.unmount()
    const west = render(<EventList events={[moment]} timeZone="America/Los_Angeles" />)
    expect(tileOf(rowOf(west.container))).toHaveTextContent('Mar12')
    expect(words(west.container.querySelector('time')?.textContent)).toBe('12 March 2027 at 14:30')
  })

  it('reads a time with an offset as its moment, and one without as the venue’s own', () => {
    const withOffset: EventItem = { id: 'o', title: 'Early call', start: '2027-03-12T01:00+02:00' }
    const wallClock: EventItem = { id: 'w', title: 'Open day', start: '2027-03-12T01:00' }
    const { container } = render(
      <EventList events={[withOffset, wallClock]} timeZone="America/Los_Angeles" />,
    )
    // 01:00 at +02:00 is 15:00 the day before in Los Angeles
    expect(tileOf(rowOf(container, 0))).toHaveTextContent('Mar11')
    expect(words(rowOf(container, 0).querySelector('time')?.textContent)).toBe('11 March 2027 at 15:00')
    // without an offset it stays as written
    expect(tileOf(rowOf(container, 1))).toHaveTextContent('Mar12')
    expect(words(rowOf(container, 1).querySelector('time')?.textContent)).toBe('12 March 2027 at 01:00')
  })

  it('a span inside one month on the tile; one across months in the line', () => {
    const { container } = render(
      <EventList
        timeZone="Pacific/Auckland"
        events={[
          { id: 'market', title: 'Spring market', start: '2027-03-19', end: '2027-03-21' },
          { id: 'course', title: 'Joinery course', start: '2027-03-29', end: '2027-04-02' },
        ]}
      />,
    )
    expect(tileOf(rowOf(container, 0))).toHaveTextContent('Mar19–21')
    expect(words(rowOf(container, 0).querySelector('time')?.textContent)).toBe('19–21 March 2027')
    expect(tileOf(rowOf(container, 1))).toHaveTextContent('Mar29')
    expect(
      words(within(rowOf(container, 1)).getByText(/April/, { selector: '[aria-hidden="true"]' }).textContent),
    ).toBe('29 March–2 April 2027')
  })

  it('shows a start that is not a date as written', () => {
    const { container } = render(
      <EventList events={[{ id: 'x', title: 'Summer fair', start: 'June, date to come' }]} timeZone="UTC" />,
    )
    expect(container.querySelector('time')).toBeNull()
    expect(screen.getByText('June, date to come')).not.toHaveAttribute('aria-hidden')
  })

  it('shows the empty line when there are no events, and nothing without one', () => {
    const { container, rerender } = render(
      <EventList events={[]} timeZone="UTC" empty="No classes this season." />,
    )
    expect(screen.getByText('No classes this season.')).toHaveAttribute('data-empty')
    rerender(<EventList events={[]} timeZone="UTC" />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('OpenRoles', () => {
  const teams: OpenRolesTeam[] = [
    {
      id: 'shop',
      name: 'Workshop',
      roles: [
        { id: 'w', title: 'Woodworker', href: '/jobs/woodworker', place: 'Tartu', type: 'Full time' },
        { id: 'f', title: 'Finisher', href: '/jobs/finisher', place: 'Tartu' },
        { id: 'a', title: 'Apprentice', href: '/jobs/apprentice' },
      ],
    },
    {
      id: 'sales',
      name: 'Shop',
      roles: [{ id: 'l', title: 'Shop lead', href: '/jobs/lead', type: 'Part time' }],
    },
    { id: 'office', name: 'Office', roles: [] },
  ]

  it('each team with its count, its roles as links named by their titles; empty teams left out', async () => {
    const { container } = render(<OpenRoles teams={teams} />)
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Workshop',
      'Shop',
    ])
    expect(screen.getByText('3 open roles')).toBeInTheDocument()
    expect(screen.getByText('1 open role')).toBeInTheDocument()
    expect(screen.queryByText('Office')).toBeNull()
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Woodworker',
      'Finisher',
      'Apprentice',
      'Shop lead',
    ])
    expect(screen.getByRole('link', { name: 'Woodworker' })).toHaveAttribute('href', '/jobs/woodworker')
    const first = container.querySelector('[data-slot="role"]') as HTMLElement
    expect(first).toHaveTextContent('Tartu · Full time')
    expect(first.querySelector('[data-slot="arrow"]')).toHaveAttribute('aria-hidden', 'true')
    await expectNoAxeViolations(container)
  })

  it('counts in its own words and locale, and takes the headings’ level', () => {
    render(
      <OpenRoles
        teams={teams}
        titleLevel={4}
        locale="et"
        countLabel={{ one: '{count} vaba koht', other: '{count} vaba kohta' }}
      />,
    )
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(2)
    expect(screen.getByText('3 vaba kohta')).toBeInTheDocument()
    expect(screen.getByText('1 vaba koht')).toBeInTheDocument()
  })

  it('shows one line when no team has a role', () => {
    const { container, rerender } = render(
      <OpenRoles teams={[{ id: 'office', name: 'Office', roles: [] }]} />,
    )
    expect(screen.getByText('No open roles right now.')).toHaveAttribute('data-empty')
    expect(screen.queryByRole('heading')).toBeNull()
    rerender(<OpenRoles teams={[]} empty="We are not hiring this spring." />)
    expect(container).toHaveTextContent('We are not hiring this spring.')
  })
})
