import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { DateField } from './DateField.js'
import { DatePicker, DateRangePicker } from './DatePicker.js'
import { TimeField } from './TimeField.js'

const formData = (container: HTMLElement) => new FormData(container.querySelector('form') ?? undefined)
const segments = () => screen.getAllByRole('spinbutton')

describe('DateField', () => {
  it('takes a typed date in the locale’s order and gives an ISO string to onChange and the form', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <DateField label="Date of birth" name="born" onChange={onChange} />
      </form>,
    )
    expect(screen.getByText('Date of birth')).toBeInTheDocument()
    expect(segments().map((s) => s.getAttribute('data-type'))).toEqual(['day', 'month', 'year'])
    await user.click(segments()[0]!)
    await user.keyboard('02041990')
    expect(onChange).toHaveBeenLastCalledWith('1990-04-02')
    expect(formData(container).get('born')).toBe('1990-04-02')
    await expectNoAxeViolations(container)
  })

  it('puts the month first for en-US', () => {
    render(<DateField aria-label="Date" locale="en-US" defaultValue="2027-03-12" />)
    expect(segments().map((s) => s.getAttribute('data-type'))).toEqual(['month', 'day', 'year'])
    expect(segments()[0]).toHaveTextContent('3')
  })

  it('shows a controlled value and steps it with the arrow keys', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<DateField aria-label="Date" value="2027-03-12" onChange={onChange} />)
    expect(segments()[0]).toHaveTextContent('12')
    await user.click(segments()[0]!)
    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith('2027-03-13')
  })

  it('is empty, with a warning, for a string it cannot read', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(
      <form>
        <DateField aria-label="Date" name="d" defaultValue="12/03/2027" />
      </form>,
    )
    expect(formData(container).get('d')).toBe('')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"12/03/2027" is not a date'))
    warn.mockRestore()
  })

  it('adds a time with a finer granularity', () => {
    const { container } = render(
      <form>
        <DateField aria-label="Starts" name="starts" granularity="minute" defaultValue="2027-03-12T10:00" />
      </form>,
    )
    expect(segments().map((s) => s.getAttribute('data-type'))).toEqual([
      'day',
      'month',
      'year',
      'hour',
      'minute',
    ])
    expect(formData(container).get('starts')).toBe('2027-03-12T10:00')
  })

  it('shows a moment on the venue’s clock and gives it back as a moment', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(
      <DateField
        aria-label="Starts"
        granularity="minute"
        timeZone="Europe/Tallinn"
        defaultValue="2027-03-12T08:00Z"
        onChange={onChange}
      />,
    )
    const hour = segments().find((s) => s.getAttribute('data-type') === 'hour')!
    expect(hour).toHaveTextContent('10')
    await user.click(hour)
    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith('2027-03-12T11:00+02:00')
  })

  it('marks a date outside the bounds as invalid', () => {
    render(
      <DateField
        aria-label="Delivery"
        minValue="2027-01-04"
        defaultValue="2027-01-01"
        validationBehavior="aria"
        errorMessage="Choose 4 January or later"
      />,
    )
    expect(screen.getByText('Choose 4 January or later')).toBeInTheDocument()
  })
})

describe('TimeField', () => {
  it('gives HH:mm to onChange and the form', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <TimeField label="Opens at" name="opens" defaultValue="09:30" onChange={onChange} />
      </form>,
    )
    expect(formData(container).get('opens')).toBe('09:30')
    const [hour] = segments()
    await user.click(hour!)
    await user.keyboard('{ArrowUp}')
    expect(onChange).toHaveBeenLastCalledWith('10:30')
    expect(formData(container).get('opens')).toBe('10:30')
    await expectNoAxeViolations(container)
  })

  it('uses the locale’s clock unless hourCycle says otherwise', () => {
    const { unmount } = render(<TimeField aria-label="Time" locale="en-US" defaultValue="14:00" />)
    expect(segments().map((s) => s.getAttribute('data-type'))).toEqual(['hour', 'minute', 'dayPeriod'])
    unmount()
    render(<TimeField aria-label="Time" locale="en-US" hourCycle={24} defaultValue="14:00" />)
    expect(segments().map((s) => s.getAttribute('data-type'))).toEqual(['hour', 'minute'])
    expect(segments()[0]).toHaveTextContent('14')
  })

  it('carries seconds only with granularity "second"', () => {
    const { container } = render(
      <form>
        <TimeField aria-label="Lap" name="lap" granularity="second" defaultValue="00:01:30" />
      </form>,
    )
    expect(formData(container).get('lap')).toBe('00:01:30')
  })
})

const dayIn = (grid: HTMLElement, n: number) =>
  within(grid)
    .getAllByRole('button')
    .find((b) => b.textContent === String(n) && !b.hasAttribute('data-outside-month'))!

describe('DatePicker', () => {
  it('opens a calendar from its button and puts the chosen day in the field and the form', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <DatePicker label="Delivery date" name="delivery" today="2027-03-10" onChange={onChange} />
      </form>,
    )
    await user.click(screen.getByRole('button', { name: /Show calendar/ }))
    const dialog = await screen.findByRole('dialog')
    const grid = within(dialog).getByRole('grid')
    expect(grid).toHaveAccessibleName(/March 2027/)
    expect(dayIn(grid, 10)).toHaveAttribute('data-current')
    await expectNoAxeViolations(document.body)
    await user.click(dayIn(grid, 15))
    expect(onChange).toHaveBeenLastCalledWith('2027-03-15')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(formData(container).get('delivery')).toBe('2027-03-15')
  })

  it('greys out unavailable days and marks a typed one invalid', async () => {
    const user = userEvent.setup()
    render(
      <DatePicker
        label="Delivery date"
        defaultValue="2027-03-07"
        unavailable={['2027-03-07']}
        validationBehavior="aria"
        errorMessage="We don't deliver that day"
      />,
    )
    expect(screen.getByText("We don't deliver that day")).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Show calendar/ }))
    const grid = within(await screen.findByRole('dialog')).getByRole('grid')
    expect(dayIn(grid, 7)).toHaveAttribute('data-unavailable')
  })

  it('adds a time with granularity minute', () => {
    const { container } = render(
      <form>
        <DatePicker label="Starts" name="starts" granularity="minute" defaultValue="2027-03-12T10:00" />
      </form>,
    )
    expect(formData(container).get('starts')).toBe('2027-03-12T10:00')
    expect(segments().map((s) => s.getAttribute('data-type'))).toContain('minute')
  })
})

describe('DateRangePicker', () => {
  it('picks a range in its calendar and posts both ends', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <DateRangePicker
          label="Your stay"
          startName="arrive"
          endName="leave"
          defaultValue={{ start: '2027-06-10', end: '2027-06-13' }}
          onChange={onChange}
        />
      </form>,
    )
    expect(formData(container).get('arrive')).toBe('2027-06-10')
    expect(formData(container).get('leave')).toBe('2027-06-13')
    await user.click(screen.getByRole('button', { name: /Show calendar/ }))
    const grid = within(await screen.findByRole('dialog')).getByRole('grid')
    await user.click(dayIn(grid, 20))
    await user.click(dayIn(grid, 22))
    expect(onChange).toHaveBeenLastCalledWith({ start: '2027-06-20', end: '2027-06-22' })
    expect(formData(container).get('leave')).toBe('2027-06-22')
    await expectNoAxeViolations(container)
  })
})
