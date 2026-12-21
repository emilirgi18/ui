import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { RatingInput } from './RatingInput.js'

describe('RatingInput', () => {
  it('is a group of five radios named “1 star” to “5 stars”, posted as `rating`', async () => {
    const { container } = render(
      <form data-testid="f">
        <RatingInput />
      </form>,
    )
    const group = screen.getByRole('radiogroup', { name: 'Your rating' })
    expect(group).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('radio')
        .map((r) => r.getAttribute('aria-label') ?? r.closest('label')?.textContent),
    ).toEqual(['1 star', '2 stars', '3 stars', '4 stars', '5 stars'])
    await userEvent.click(screen.getByRole('radio', { name: '4 stars' }))
    expect(new FormData(screen.getByTestId('f') as HTMLFormElement).get('rating')).toBe('4')
    expect(container.querySelectorAll('[data-lit]')).toHaveLength(4)
    expect(container.querySelector('[data-slot="rating-input-value"]')).toHaveTextContent('4 stars')
    expect(container.querySelector('[data-slot="rating-input-value"]')).toHaveAttribute('aria-hidden', 'true')
    await expectNoAxeViolations(container)
  })

  it('moves and chooses with the arrow keys', async () => {
    const onChange = vi.fn()
    render(<RatingInput defaultValue={2} onChange={onChange} />)
    await userEvent.tab()
    expect(screen.getByRole('radio', { name: '2 stars' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(screen.getByRole('radio', { name: '4 stars' })).toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith(4)
    await userEvent.keyboard('{ArrowLeft}')
    expect(onChange).toHaveBeenLastCalledWith(3)
  })

  it('fills the stars up to the one pointed at, and back to the chosen value after', async () => {
    const { container } = render(<RatingInput defaultValue={2} />)
    await userEvent.hover(screen.getByRole('radio', { name: '5 stars' }).closest('label')!)
    expect(container.querySelectorAll('[data-lit]')).toHaveLength(5)
    await userEvent.unhover(screen.getByRole('radio', { name: '5 stars' }).closest('label')!)
    expect(container.querySelectorAll('[data-lit]')).toHaveLength(2)
  })

  it('takes a name, a required mark, its own words, and a controlled value', () => {
    const { rerender } = render(
      <form data-testid="f">
        <RatingInput
          name="glaze"
          label="The glaze"
          isRequired
          value={3}
          labels={{ stars: { one: '{count} täht', other: '{count} tähte' } }}
        />
      </form>,
    )
    expect(screen.getByRole('radio', { name: '1 täht' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '3 tähte' })).toBeChecked()
    expect(new FormData(screen.getByTestId('f') as HTMLFormElement).get('glaze')).toBe('3')
    expect(screen.getAllByRole('radio')[0]).toBeRequired()
    rerender(
      <form data-testid="f">
        <RatingInput name="glaze" value={null} />
      </form>,
    )
    expect(screen.getAllByRole('radio').some((r) => (r as HTMLInputElement).checked)).toBe(false)
  })

  it('sends real radio inputs in the server’s HTML, so it posts before the script runs', () => {
    const html = renderToString(<RatingInput defaultValue={4} />)
    expect(html.match(/<input[^>]*type="radio"[^>]*name="rating"/g)).toHaveLength(5)
    expect(html).toMatch(/<input[^>]*value="4"[^>]*checked=""|<input[^>]*checked=""[^>]*value="4"/)
  })
})
