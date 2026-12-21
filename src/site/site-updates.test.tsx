import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Changelog, type ChangelogEntry } from './Changelog.js'
import { StatusBoard, worstStatus, type StatusIncident, type StatusSystem } from './StatusBoard.js'

const entries: ChangelogEntry[] = [
  {
    version: '1.4.0',
    date: '2027-03-12',
    title: 'Calendars',
    changes: [
      { kind: 'fixed', text: 'Times in March no longer move by an hour.' },
      { kind: 'added', text: 'Add a class to your calendar.' },
      { kind: 'security', text: 'Sessions end after 30 days.' },
      { kind: 'added', text: 'A week view.' },
    ],
  },
  { date: '2027-02-01', changes: [{ kind: 'changed', text: 'New prices.' }] },
  { date: '2027-02-01', body: <p>A quiet week.</p> },
]

describe('Changelog', () => {
  it('gives each entry an id, a heading and its date, newest first as given', async () => {
    const { container } = render(<Changelog entries={entries} />)
    const articles = Array.from(container.querySelectorAll('article'))
    expect(articles.map((a) => a.id)).toEqual(['v1.4.0', '2027-02-01', '2027-02-01-2'])
    expect(screen.getByRole('heading', { level: 2, name: '1.4.0 Calendars' })).toBeInTheDocument()
    const time = articles[0]!.querySelector('time')!
    expect(time).toHaveAttribute('datetime', '2027-03-12')
    expect(time).toHaveTextContent('12 March 2027')
    // an entry with neither version nor title is headed by its date
    const dated = within(articles[1]!).getByRole('heading', { level: 2 })
    expect(dated).toHaveTextContent('1 February 2027')
    expect(dated.querySelector('time')).toHaveAttribute('datetime', '2027-02-01')
    expect(articles[2]).toHaveTextContent('A quiet week.')
    await expectNoAxeViolations(container)
  })

  it('groups the changes in a fixed order under their kind’s words', () => {
    const { container } = render(<Changelog entries={entries.slice(0, 1)} titleLevel={3} />)
    const groups = Array.from(container.querySelectorAll('section'))
    expect(groups.map((g) => g.dataset.kind)).toEqual(['added', 'fixed', 'security'])
    expect(screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent)).toEqual([
      'Added',
      'Fixed',
      'Security',
    ])
    expect(
      within(groups[0]!)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['Add a class to your calendar.', 'A week view.'])
  })

  it('takes the kinds’ words and the locale', () => {
    render(<Changelog entries={entries.slice(0, 1)} locale="de-DE" labels={{ added: 'Neu' }} />)
    expect(screen.getByRole('heading', { name: 'Neu' })).toBeInTheDocument()
    expect(screen.getByText('12. März 2027')).toBeInTheDocument()
  })
})

const systems: StatusSystem[] = [
  { id: 'site', name: 'Website', status: 'up', uptime: '99.98% over 90 days' },
  { id: 'book', name: 'Booking', status: 'slow', note: 'Card payments only', group: 'apps' },
  { id: 'shop', name: 'Shop', status: 'up', group: 'apps' },
]
const incidents: StatusIncident[] = [
  {
    id: 'pay',
    title: 'Slow card payments',
    status: 'monitoring',
    systems: ['Booking'],
    updates: [
      { time: '2027-03-12T14:05:00Z', status: 'monitoring', text: 'A fix is out; we are watching.' },
      { time: '2027-03-12T13:20:00Z', status: 'investigating', text: 'Payments take a minute.' },
    ],
  },
  {
    id: 'old',
    title: 'Shop offline',
    status: 'resolved',
    updates: [{ time: '2027-03-01T09:00:00Z', status: 'resolved', text: 'Back.' }],
  },
]

describe('StatusBoard', () => {
  it('sums up the worst status in words, with an icon, never colour alone', async () => {
    const { container } = render(
      <StatusBoard
        systems={systems}
        groups={[{ id: 'apps', title: 'Apps' }]}
        updated="2027-03-12T14:10:00Z"
        timeZone="Europe/Tallinn"
        incidents={incidents}
        pastHref="/status/history"
      />,
    )
    const board = container.querySelector('[data-slot=status-board]') as HTMLElement
    expect(board.dataset.status).toBe('slow')
    expect(screen.getByText('Some systems are slow')).toBeInTheDocument()
    // the time is the venue's: 14:10 UTC is 16:10 in Tallinn in March
    expect(screen.getByText(/^Updated/)).toHaveTextContent('Updated 12 March 2027 at 16:10')
    expect(board.querySelector('time')).toHaveAttribute('datetime', '2027-03-12T14:10:00Z')
    // no live region: nothing here changes on its own
    expect(board.querySelector('[role=status], [role=alert], [aria-live]')).toBeNull()

    const rows = Array.from(board.querySelectorAll('[data-slot=status-system]'))
    expect(rows.map((r) => r.textContent)).toEqual([
      'Website99.98% over 90 daysWorking',
      'BookingCard payments onlySlow',
      'ShopWorking',
    ])
    expect(screen.getByRole('heading', { level: 3, name: 'Apps' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('lists open incidents first and past ones after, updates newest first', () => {
    render(<StatusBoard systems={systems} incidents={incidents} pastHref="/status/history" />)
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings).toEqual(['Current incidents', 'Systems', 'Past incidents'])
    const open = screen.getByRole('heading', { level: 3, name: 'Slow card payments' }).closest('article')!
    expect(open).toHaveTextContent('Affects Booking')
    expect(
      within(open)
        .getAllByRole('listitem')
        .map((li) => li.querySelector('time')?.textContent),
    ).toEqual(['12 March 2027 at 14:05', '12 March 2027 at 13:20'])
    expect(screen.getByRole('link', { name: 'All past incidents' })).toHaveAttribute(
      'href',
      '/status/history',
    )
  })

  it('says all is working with no incidents, and takes the app’s own summary and labels', () => {
    const { rerender } = render(<StatusBoard systems={[systems[0]!]} />)
    expect(screen.getByText('All systems working')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Past incidents' })).toBeNull()
    rerender(
      <StatusBoard
        systems={[{ id: 'x', name: 'Kassa', status: 'down' }]}
        labels={{
          summary: { down: 'Mõni süsteem ei tööta' },
          status: { down: 'Maas' },
          updated: 'Uuendatud {time}',
        }}
        updated="2027-03-12"
        locale="et"
      />,
    )
    expect(screen.getByText('Mõni süsteem ei tööta')).toBeInTheDocument()
    expect(screen.getByText('Maas')).toBeInTheDocument()
    expect(screen.getByText(/^Uuendatud/)).toHaveTextContent('Uuendatud 12. märts 2027')
    rerender(<StatusBoard systems={systems} summary="Payments are slow; bookings still work." />)
    expect(screen.getByText('Payments are slow; bookings still work.')).toBeInTheDocument()
  })

  it('works out the worst status', () => {
    expect(worstStatus([])).toBe('up')
    expect(worstStatus([{ status: 'maintenance' }, { status: 'up' }])).toBe('maintenance')
    expect(worstStatus([{ status: 'maintenance' }, { status: 'slow' }])).toBe('slow')
    expect(worstStatus([{ status: 'slow' }, { status: 'down' }, { status: 'up' }])).toBe('down')
  })
})
