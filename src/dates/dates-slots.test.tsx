import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { TimeSlots } from './TimeSlots.js'

const day = ['09:00', '09:30', { time: '10:00', taken: true }, '12:00', '14:30', '17:00', '18:30']

describe('TimeSlots', () => {
  it('is a radio group: one choice, arrow keys between times, taken times skipped', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <TimeSlots label="Times on Tuesday 12 March" name="time" slots={day} onChange={onChange} />
      </form>,
    )
    const group = screen.getByRole('radiogroup', { name: 'Times on Tuesday 12 March' })
    await user.click(within(group).getByRole('radio', { name: '09:30' }))
    expect(onChange).toHaveBeenLastCalledWith('09:30')
    await user.keyboard('{ArrowRight}')
    // 10:00 is taken, so the next choice is 12:00
    expect(within(group).getByRole('radio', { name: '12:00' })).toBeChecked()
    expect(new FormData(container.querySelector('form')!).get('time')).toBe('12:00')
    await expectNoAxeViolations(container)
  })

  it('says a taken time is taken, and it can’t be chosen', () => {
    render(<TimeSlots aria-label="Times" slots={day} />)
    const takenTime = screen.getByRole('radio', { name: /^10:00\W+taken$/ })
    expect(takenTime).toBeDisabled()
  })

  it('groups by morning, afternoon (from 12:00) and evening (from 17:00)', () => {
    render(<TimeSlots aria-label="Times" slots={day} />)
    const morning = screen.getByRole('group', { name: 'Morning' })
    expect(within(morning).getAllByRole('radio')).toHaveLength(3)
    expect(within(screen.getByRole('group', { name: 'Afternoon' })).getAllByRole('radio')).toHaveLength(2)
    expect(within(screen.getByRole('group', { name: 'Evening' })).getAllByRole('radio')).toHaveLength(2)
  })

  it('leaves the groups out for a day in one part, or when asked', () => {
    const { unmount } = render(<TimeSlots aria-label="Times" slots={['09:00', '10:00']} />)
    expect(screen.queryByRole('group')).toBeNull()
    unmount()
    render(<TimeSlots aria-label="Times" slots={day} groups={false} />)
    expect(screen.queryByRole('group')).toBeNull()
  })

  it('writes times by the locale and the hour cycle', () => {
    const { unmount } = render(<TimeSlots aria-label="Times" slots={['14:30']} locale="en-US" />)
    expect(screen.getByRole('radio')).toHaveAccessibleName('2:30 PM')
    unmount()
    render(<TimeSlots aria-label="Times" slots={['14:30']} locale="en-US" hourCycle={24} />)
    expect(screen.getByRole('radio')).toHaveAccessibleName('14:30')
  })

  it('shows the zone under the times, linked as the description, and a note in a slot', () => {
    render(
      <TimeSlots
        label="Times"
        slots={[{ time: '09:00', note: '2 left' }]}
        timeZoneLabel="Times are Tallinn time"
      />,
    )
    expect(screen.getByRole('radiogroup')).toHaveAccessibleDescription('Times are Tallinn time')
    expect(screen.getByText('2 left')).toBeInTheDocument()
  })

  it('says when a day has no times', () => {
    render(<TimeSlots aria-label="Times" slots={[]} />)
    expect(screen.getByText('No times left on this day')).toBeInTheDocument()
  })

  it('shows an error and marks the group invalid', () => {
    render(<TimeSlots aria-label="Times" slots={day} isInvalid errorMessage="Choose a time" />)
    expect(screen.getByText('Choose a time')).toBeInTheDocument()
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true')
  })
  it('posts the time under its name, and nothing without one', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <TimeSlots label="Named" name="time" slots={['09:00', '10:30']} />
        <TimeSlots label="Unnamed" slots={['11:00', '12:30']} />
      </form>,
    )
    await user.click(screen.getByRole('radio', { name: '10:30' }))
    await user.click(screen.getByRole('radio', { name: '12:30' }))
    expect([...new FormData(container.querySelector('form')!)]).toEqual([['time', '10:30']])
  })
})
