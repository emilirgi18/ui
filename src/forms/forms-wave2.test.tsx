import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { ComboBox, ComboBoxItem } from './ComboBox.js'
import { NumberField } from './NumberField.js'
import { SegmentedControl } from './SegmentedControl.js'
import { RangeSlider, Slider } from './Slider.js'

const towns = [
  { id: 'tln', name: 'Tallinn' },
  { id: 'trt', name: 'Tartu' },
  { id: 'prn', name: 'Pärnu' },
]

describe('ComboBox', () => {
  function Towns(props: { onSelectionChange?: (key: unknown) => void }) {
    return (
      <ComboBox label="Town" items={towns} description="Where the order goes" {...props}>
        {(t) => <ComboBoxItem id={t.id}>{t.name}</ComboBoxItem>}
      </ComboBox>
    )
  }

  it('filters as you type, ignoring accents, and picks with the keyboard', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    render(<Towns onSelectionChange={onSelectionChange} />)
    const input = screen.getByRole('combobox', { name: 'Town' })
    expect(input).toHaveAccessibleDescription('Where the order goes')
    await user.type(input, 'parn')
    const list = screen.getByRole('listbox')
    expect(
      within(list)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Pärnu'])
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelectionChange).toHaveBeenCalledWith('prn')
    expect(input).toHaveValue('Pärnu')
  })

  it('says so when nothing matches', async () => {
    const user = userEvent.setup()
    render(<Towns />)
    await user.type(screen.getByRole('combobox'), 'zzz')
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('opens the whole list from its button and passes axe', async () => {
    const user = userEvent.setup()
    const { container } = render(<Towns />)
    await user.click(screen.getByRole('button'))
    expect(screen.getAllByRole('option')).toHaveLength(3)
    await expectNoAxeViolations(container)
  })
})

describe('NumberField', () => {
  it('steps with the arrow keys and the buttons, within its bounds', async () => {
    const user = userEvent.setup()
    render(<NumberField label="Seats" defaultValue={2} minValue={1} maxValue={3} />)
    const input = screen.getByRole('textbox', { name: 'Seats' })
    await user.click(input)
    await user.keyboard('{ArrowUp}')
    expect(input).toHaveValue('3')
    await user.keyboard('{ArrowUp}')
    expect(input).toHaveValue('3')
    const [decrease, increase] = screen.getAllByRole('button')
    expect(increase).toBeDisabled()
    await user.click(decrease!)
    await user.click(decrease!)
    expect(input).toHaveValue('1')
    expect(decrease).toBeDisabled()
  })

  it('formats its value and passes axe', async () => {
    const { container } = render(
      <NumberField
        label="Price"
        defaultValue={12.5}
        formatOptions={{ style: 'currency', currency: 'EUR' }}
      />,
    )
    expect(screen.getByRole('textbox', { name: 'Price' })).toHaveValue('€12.50')
    await expectNoAxeViolations(container)
  })
})

describe('Slider and RangeSlider', () => {
  it('moves with the keyboard and shows its value', async () => {
    const user = userEvent.setup()
    const { container } = render(<Slider label="Volume" defaultValue={40} step={10} />)
    const slider = screen.getByRole('slider', { name: 'Volume' })
    await user.tab()
    expect(slider).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuetext', '50')
    expect(container.querySelector('output')).toHaveTextContent('50')
    await user.keyboard('{End}')
    expect(slider).toHaveAttribute('aria-valuetext', '100')
    await expectNoAxeViolations(container)
  })

  it('has two named thumbs that cannot cross, and shows the range', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { container } = render(
      <RangeSlider
        label="Price"
        minValue={0}
        maxValue={500}
        step={50}
        defaultValue={[50, 100]}
        onChange={onChange}
        formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      />,
    )
    const min = screen.getByRole('slider', { name: /Minimum/ })
    const max = screen.getByRole('slider', { name: /Maximum/ })
    expect(container.querySelector('output')).toHaveTextContent('€50 – €100')
    await user.tab()
    expect(min).toHaveFocus()
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(min).toHaveAttribute('aria-valuetext', '€100')
    expect(max).toHaveAttribute('aria-valuetext', '€100')
    expect(onChange).toHaveBeenLastCalledWith([100, 100])
    await expectNoAxeViolations(container)
  })
})

describe('SegmentedControl', () => {
  const views = [
    { id: 'list', label: 'List' },
    { id: 'board', label: 'Board' },
    { id: 'calendar', label: 'Calendar' },
  ]

  it('is a radio group with the first option chosen, and one always stays chosen', async () => {
    const user = userEvent.setup()
    const { container } = render(<SegmentedControl aria-label="View" items={views} />)
    expect(screen.getByRole('radiogroup', { name: 'View' })).toBeInTheDocument()
    const list = screen.getByRole('radio', { name: 'List' })
    expect(list).toHaveAttribute('aria-checked', 'true')
    await user.click(list)
    expect(list).toHaveAttribute('aria-checked', 'true')
    expect(container.querySelectorAll('[data-slot="segment-indicator"]')).toHaveLength(1)
    await expectNoAxeViolations(container)
  })

  it('moves with the arrow keys and chooses with Space', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [view, setView] = useState<string | number>('board')
      return (
        <>
          <SegmentedControl aria-label="View" items={views} selectedKey={view} onSelectionChange={setView} />
          <output>{view}</output>
        </>
      )
    }
    render(<Controlled />)
    // React Aria's group is a toolbar for focus: Tab lands on the first option, arrows move on
    await user.tab()
    expect(screen.getByRole('radio', { name: 'List' })).toHaveFocus()
    await user.keyboard('{ArrowRight}{ArrowRight} ')
    expect(screen.getByRole('radio', { name: 'Calendar' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('calendar', { selector: 'output' })).toBeInTheDocument()
  })
})
