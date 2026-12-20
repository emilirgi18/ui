import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from './Checkbox.js'
import { Radio, RadioGroup } from './Radio.js'
import { Switch } from './Switch.js'

// The parts sit on React Aria's field + button pair; props must land where the single part put them.
describe('choice parts keep their props where they were', () => {
  it('puts classes, data attributes and pointer handlers on the label, the id on the input', async () => {
    const onPointerDown = vi.fn()
    const onHoverStart = vi.fn()
    const onFocus = vi.fn()
    const user = userEvent.setup()
    render(
      <Checkbox
        id="news"
        className="my-row"
        data-testid="row"
        onPointerDown={onPointerDown}
        onHoverStart={onHoverStart}
        onFocus={onFocus}
      >
        News
      </Checkbox>,
    )
    const row = screen.getByTestId('row')
    expect(row.tagName).toBe('LABEL')
    expect(row).toHaveClass('my-row')
    expect(row).toHaveAttribute('data-slot', 'checkbox')
    expect(screen.getByRole('checkbox')).toHaveAttribute('id', 'news')
    await user.click(row)
    expect(onPointerDown).toHaveBeenCalled()
    expect(onHoverStart).toHaveBeenCalled()
    expect(onFocus).toHaveBeenCalled()
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('leaves the wrapper out of the layout', () => {
    const { container } = render(
      <>
        <Checkbox>A</Checkbox>
        <RadioGroup aria-label="Size">
          <Radio value="s">S</Radio>
        </RadioGroup>
        <Switch>B</Switch>
      </>,
    )
    for (const slot of ['checkbox-field', 'radio-field', 'switch-field']) {
      const field = container.querySelector(`[data-slot="${slot}"]`)
      expect(field).toHaveClass('contents')
      expect(field?.firstElementChild?.tagName).toBe('LABEL')
    }
  })

  it('takes a render function for classes with the state', async () => {
    const user = userEvent.setup()
    render(<Switch className={({ isSelected }) => (isSelected ? 'on' : 'off')}>Wi-Fi</Switch>)
    const label = screen.getByText('Wi-Fi').closest('label')!
    expect(label).toHaveClass('off')
    await user.click(label)
    expect(label).toHaveClass('on')
  })
})
