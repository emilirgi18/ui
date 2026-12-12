import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Meter } from './Meter.js'

describe('Meter', () => {
  it('is a labelled meter whose value text always shows', async () => {
    const { container } = render(
      <Meter label="Storage" value={7.2} maxValue={10} valueLabel="7.2 of 10 GB" />,
    )
    const meter = screen.getByRole('meter', { name: 'Storage' })
    expect(meter).toHaveAttribute('aria-valuetext', '7.2 of 10 GB')
    expect(screen.getByText('7.2 of 10 GB')).toBeInTheDocument()
    expect(container.querySelector('[data-slot="meter-fill"]')).toHaveAttribute('data-level', 'normal')
    await expectNoAxeViolations(container)
  })

  it('turns warning and danger at its thresholds', () => {
    const { container, rerender } = render(<Meter aria-label="Seats" value={80} />)
    const fill = () => container.querySelector('[data-slot="meter-fill"]')!
    expect(fill()).toHaveAttribute('data-level', 'warning')
    rerender(<Meter aria-label="Seats" value={96} />)
    expect(fill()).toHaveAttribute('data-level', 'danger')
    rerender(<Meter aria-label="Seats" value={60} thresholds={{ warning: 0.5 }} />)
    expect(fill()).toHaveAttribute('data-level', 'warning')
  })
})
