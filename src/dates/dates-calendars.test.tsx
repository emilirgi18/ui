import { act, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Calendar, RangeCalendar } from './Calendar.js'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const day = (n: number) =>
  screen
    .getAllByRole('button')
    .find((b) => b.textContent === String(n) && !b.closest('[data-outside-month]'))!
const cellOf = (n: number) => day(n)

describe('Calendar', () => {
  it('shows the value’s month and picks a day by press and by keys', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <Calendar aria-label="Pick a day" defaultValue="2027-03-12" onChange={onChange} />,
    )
    expect(screen.getByText('March 2027')).toBeInTheDocument()
    await user.click(day(15))
    expect(onChange).toHaveBeenLastCalledWith('2027-03-15')
    await user.keyboard('{ArrowRight}{Enter}')
    expect(onChange).toHaveBeenLastCalledWith('2027-03-16')
    await user.keyboard('{PageDown}')
    expect(screen.getByText('April 2027')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('starts on defaultMonth, then today, then minValue', () => {
    const { unmount } = render(<Calendar aria-label="A" defaultMonth="2027-05" today="2027-03-12" />)
    expect(screen.getByText('May 2027')).toBeInTheDocument()
    unmount()
    render(<Calendar aria-label="B" minValue="2028-01-10" />)
    expect(screen.getByText('January 2028')).toBeInTheDocument()
  })

  it('greys out unavailable days and days outside the bounds, and they can’t be chosen', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Calendar
        aria-label="Delivery"
        defaultMonth="2027-03"
        minValue="2027-03-04"
        unavailable={(d) => new Date(d).getUTCDay() === 0}
        onChange={onChange}
      />,
    )
    expect(cellOf(3)).toHaveAttribute('aria-disabled', 'true')
    expect(cellOf(7)).toHaveAttribute('data-unavailable') // a Sunday
    await user.click(cellOf(7))
    await user.click(cellOf(3))
    expect(onChange).not.toHaveBeenCalled()
    await user.click(cellOf(8))
    expect(onChange).toHaveBeenCalledWith('2027-03-08')
  })

  it('takes a list of unavailable days', () => {
    render(<Calendar aria-label="A" defaultMonth="2027-03" unavailable={['2027-03-10']} />)
    expect(cellOf(10)).toHaveAttribute('data-unavailable')
    expect(cellOf(11)).not.toHaveAttribute('data-unavailable')
  })

  it('rings the app’s today, not the clock’s', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2027-03-20T12:00:00Z'))
    render(<Calendar aria-label="A" today="2027-03-12" />)
    expect(cellOf(12)).toHaveAttribute('data-current')
    expect(cellOf(20)).not.toHaveAttribute('data-current')
  })

  it('works out today in its time zone when the app gives none', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2027-03-12T11:30:00Z')) // 13 March in Auckland
    render(<Calendar aria-label="A" defaultMonth="2027-03" timeZone="Pacific/Auckland" />)
    expect(cellOf(13)).toHaveAttribute('data-current')
  })

  it('picks several days with selectionMode multiple', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Calendar
        aria-label="Days off"
        selectionMode="multiple"
        defaultValue={['2027-03-02']}
        onChange={onChange}
      />,
    )
    await user.click(cellOf(9))
    expect(onChange).toHaveBeenLastCalledWith(['2027-03-02', '2027-03-09'])
  })

  it('starts the week on the locale’s first day, or on firstDayOfWeek', () => {
    const { unmount } = render(<Calendar aria-label="A" defaultMonth="2027-03" />)
    const first = () => document.querySelector('th')
    expect(first()).toHaveTextContent('M')
    unmount()
    const r = render(<Calendar aria-label="A" defaultMonth="2027-03" locale="en-US" />)
    expect(first()).toHaveTextContent('S')
    r.unmount()
    render(<Calendar aria-label="A" defaultMonth="2027-03" locale="en-US" firstDayOfWeek="mon" />)
    expect(first()).toHaveTextContent('M')
  })

  it('jumps by month and year with the pickers', async () => {
    const user = userEvent.setup()
    render(<Calendar aria-label="Date of birth" defaultValue="1990-04-02" pickers />)
    await user.selectOptions(screen.getByRole('combobox', { name: /year/i }), '1985')
    await user.selectOptions(
      screen.getByRole('combobox', { name: /month/i }),
      screen.getByRole('option', { name: 'Jul' }),
    )
    expect(screen.getByRole('grid')).toHaveAccessibleName(/July 1985/)
  })

  it('shows two months side by side', () => {
    render(<Calendar aria-label="A" defaultMonth="2027-03" visibleMonths={2} />)
    expect(screen.getAllByRole('grid')).toHaveLength(2)
    expect(screen.getAllByText(/March.+April 2027/).length).toBeGreaterThan(0)
  })
})

describe('RangeCalendar', () => {
  it('picks the first and the last day', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <RangeCalendar aria-label="Your stay" defaultMonth="2027-06" onChange={onChange} />,
    )
    await user.click(cellOf(10))
    await user.click(cellOf(13))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2027-06-10', end: '2027-06-13' })
    expect(cellOf(11)).toHaveAttribute('data-selected')
    await expectNoAxeViolations(container)
  })

  it('won’t run across an unavailable day', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(
      <RangeCalendar
        aria-label="Stay"
        defaultMonth="2027-06"
        unavailable={['2027-06-12']}
        onChange={onChange}
      />,
    )
    await user.click(cellOf(10))
    await user.click(cellOf(14))
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('server render and hydration', () => {
  it('renders a still month on the server, hidden from screen readers', () => {
    const html = renderToString(<Calendar aria-label="A" defaultValue="2027-03-12" today="2027-03-10" />)
    expect(html).toContain('data-preview')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('March 2027')
    expect(html).not.toContain('role="grid"')
    const box = document.createElement('div')
    box.innerHTML = html
    const cell12 = [...box.querySelectorAll('[data-slot="calendar-cell"]')].find(
      (c) => c.textContent === '12' && !c.hasAttribute('data-outside-month'),
    )
    expect(cell12).toHaveAttribute('data-selected')
  })

  it('hydrates a server render from another time zone without a mismatch, then goes live', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2027-03-12T11:30:00Z')) // 13 March in Auckland, 12 March in UTC
    const before = process.env.TZ
    process.env.TZ = 'Pacific/Auckland'
    const ui = <Calendar aria-label="Pick a day" defaultMonth="2027-03" />
    const html = renderToString(ui)
    process.env.TZ = 'UTC'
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
    expect(within(container).getByRole('grid')).toBeInTheDocument()
    expect(container.querySelector('[data-preview]')).toBeNull()
    process.env.TZ = before
    container.remove()
  })
})
