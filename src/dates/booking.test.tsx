import { act, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Booking, type BookingDay } from './Booking.js'

const days: BookingDay[] = [
  { date: '2027-03-09', slots: ['10:00'] },
  { date: '2027-03-11', slots: ['09:00', '10:30', { time: '14:00', taken: true }] },
  { date: '2027-03-12', slots: [{ time: '09:00', taken: true }] },
  { date: '2027-03-15', slots: ['16:00', '17:30'] },
]

const hidden = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`)?.value

afterEach(() => vi.restoreAllMocks())

describe('Booking', () => {
  it('starts on the first day with a free time from today; full, unlisted and past days are off', async () => {
    const { container } = render(
      <Booking availability={days} timeZone="Europe/Tallinn" today="2027-03-10" action="/book" />,
    )
    expect(screen.getByRole('grid')).toHaveAccessibleName(/March 2027/)
    expect(screen.getByRole('button', { name: /11 March 2027/ })).toHaveAttribute('data-selected')
    for (const day of [9, 12, 13]) {
      const cell = screen.getByRole('button', { name: new RegExp(`, ${day} March 2027`) })
      expect(cell.hasAttribute('data-unavailable') || cell.hasAttribute('data-disabled')).toBe(true)
    }
    const times = screen.getByRole('radiogroup', { name: 'Thursday 11 March' })
    expect(
      within(times)
        .getAllByRole('radio')
        .map((r) => r.getAttribute('value')),
    ).toEqual(['09:00', '10:30', '14:00'])
    expect(within(times).getByRole('radio', { name: /14:00/ })).toBeDisabled()
    expect(hidden(container, 'date')).toBe('2027-03-11')
    expect(hidden(container, 'time')).toBe('')
    expect(hidden(container, 'timeZone')).toBe('Europe/Tallinn')
    expect(screen.getByRole('textbox', { name: /^Name/ })).toBeRequired()
    expect(screen.getByRole('textbox', { name: /^Email/ })).toBeRequired()
    expect(screen.getByRole('textbox', { name: /^Note/ })).not.toBeRequired()
    expect(screen.getByRole('button', { name: 'Book' })).toHaveAttribute('type', 'submit')
    await expectNoAxeViolations(container)
  })

  it('posts the day, time and zone with the fields', async () => {
    const user = userEvent.setup()
    const sent = vi.fn()
    render(
      <Booking
        availability={days}
        timeZone="Europe/Tallinn"
        today="2027-03-10"
        action={(data) => sent(Object.fromEntries(data))}
      >
        <input type="hidden" name="people" value="2" />
      </Booking>,
    )
    await user.click(screen.getByRole('button', { name: /15 March 2027/ }))
    await user.click(screen.getByRole('radio', { name: '17:30' }))
    await user.type(screen.getByRole('textbox', { name: /^Name/ }), 'Mari Tamm')
    await user.type(screen.getByRole('textbox', { name: /^Email/ }), 'mari@studio.example')
    await user.click(screen.getByRole('button', { name: 'Book' }))
    await waitFor(() => expect(sent).toHaveBeenCalled())
    expect(sent).toHaveBeenCalledWith({
      date: '2027-03-15',
      time: '17:30',
      timeZone: 'Europe/Tallinn',
      name: 'Mari Tamm',
      email: 'mari@studio.example',
      note: '',
      people: '2',
    })
  })

  it('Book without a time: "Choose a time" on the times, focus there, nothing sent', async () => {
    const user = userEvent.setup()
    const sent = vi.fn()
    render(<Booking availability={days} timeZone="Europe/Tallinn" today="2027-03-10" action={sent} />)
    await user.click(screen.getByRole('button', { name: 'Book' }))
    const times = screen.getByRole('radiogroup', { name: 'Thursday 11 March' })
    expect(times).toHaveAccessibleDescription(/Choose a time/)
    expect(screen.getByRole('radio', { name: '09:00' })).toHaveFocus()
    expect(sent).not.toHaveBeenCalled()
    await user.click(screen.getByRole('radio', { name: '10:30' }))
    expect(times).not.toHaveAccessibleDescription(/Choose a time/)
  })

  it('shows the site’s errors under their fields, focuses the times first, and clears each once edited', async () => {
    const user = userEvent.setup()
    render(
      <Booking
        availability={days}
        timeZone="Europe/Tallinn"
        today="2027-03-10"
        action="/book"
        message="Please check the form"
        tone="danger"
        errors={{ time: 'That time was just taken', email: 'Check the address' }}
        defaultValues={{ date: '2027-03-15', name: 'Mari Tamm', email: 'mari@' }}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Please check the form')
    const times = screen.getByRole('radiogroup', { name: 'Monday 15 March' })
    expect(times).toHaveAccessibleDescription(/That time was just taken/)
    expect(screen.getByRole('textbox', { name: /^Email/ })).toHaveAccessibleDescription(/Check the address/)
    await waitFor(() => expect(screen.getByRole('radio', { name: '16:00' })).toHaveFocus())
    await user.click(screen.getByRole('radio', { name: '16:00' }))
    expect(times).not.toHaveAccessibleDescription(/That time was just taken/)
    expect(screen.getByRole('textbox', { name: /^Email/ })).toHaveAccessibleDescription(/Check the address/)
  })

  it('refills the day and time after a failed send, when they are still free', () => {
    const { container } = render(
      <Booking
        availability={days}
        timeZone="Europe/Tallinn"
        today="2027-03-10"
        action="/book"
        defaultValues={{ date: '2027-03-15', time: '17:30', name: 'Mari Tamm' }}
      />,
    )
    expect(screen.getByRole('radio', { name: '17:30' })).toBeChecked()
    expect(hidden(container, 'date')).toBe('2027-03-15')
    expect(hidden(container, 'time')).toBe('17:30')
    expect(screen.getByRole('textbox', { name: /^Name/ })).toHaveValue('Mari Tamm')
  })

  it('says so when no day has a free time', () => {
    render(
      <Booking
        availability={[{ date: '2027-03-12', slots: [{ time: '09:00', taken: true }] }]}
        timeZone="Europe/Tallinn"
        today="2027-03-10"
        action="/book"
        labels={{ noTimes: 'Fully booked' }}
      />,
    )
    expect(screen.getByText('Fully booked')).toBeInTheDocument()
  })

  it('adds the honeypot only when asked', () => {
    const plain = render(
      <Booking availability={days} timeZone="Europe/Tallinn" today="2027-03-10" action="/book" />,
    )
    expect(plain.container.querySelector('[data-slot="honeypot"]')).toBeNull()
    plain.unmount()
    const { container } = render(
      <Booking
        availability={days}
        timeZone="Europe/Tallinn"
        today="2027-03-10"
        action="/book"
        honeypot="website"
      />,
    )
    expect(new FormData(container.querySelector('form')!).get('website')).toBe('')
  })

  it('renders a still month and the first free day on the server, then hydrates without a mismatch', async () => {
    const ui = <Booking availability={days} timeZone="Europe/Tallinn" today="2027-03-10" action="/book" />
    const before = process.env.TZ
    process.env.TZ = 'Pacific/Auckland'
    const html = renderToString(ui)
    process.env.TZ = 'UTC'
    expect(html).toContain('data-preview')
    expect(html).not.toContain('role="grid"')
    expect(html).toContain('value="2027-03-11"')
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
    expect(within(container).getByText('Times are Tallinn time')).toBeInTheDocument()
    process.env.TZ = before
    container.remove()
  })
})
