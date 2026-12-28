import { render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import type { FormEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Form } from 'react-aria-components'
import { expectNoAxeViolations } from '../test/axe.js'
import { Button } from '../foundations/Button.js'
import { Checkbox, CheckboxGroup } from './Checkbox.js'
import { Radio, RadioGroup } from './Radio.js'
import { Select, SelectItem } from './Select.js'
import { Switch } from './Switch.js'
import { SearchField } from './SearchField.js'
import { TextArea, TextField } from './TextField.js'

describe('TextField', () => {
  it('labels the input and links its help text', async () => {
    const { container } = render(
      <TextField label="Email" description="We only use it to sign you in." type="email" />,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input).toHaveAccessibleDescription('We only use it to sign you in.')
    await expectNoAxeViolations(container)
  })

  it('shows its error when invalid and marks the input', async () => {
    const { container } = render(<TextField label="Email" isInvalid errorMessage="Enter an email address." />)
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter an email address.')
    await expectNoAxeViolations(container)
  })

  it('validates a required field on submit', async () => {
    const user = userEvent.setup()
    render(
      <Form>
        <TextField label="Name" isRequired errorMessage="Enter your name." />
        <Button type="submit">Send</Button>
      </Form>,
    )
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Enter your name.')).toBeInTheDocument()
  })

  it('clears the error as the field is typed in, so leaving it moves nothing', async () => {
    const user = userEvent.setup()
    const sent = vi.fn((e: FormEvent) => e.preventDefault())
    render(
      <Form onSubmit={sent}>
        <TextField label="Name" isRequired errorMessage="Enter your name." />
        <TextArea label="Message" isRequired errorMessage="Write a message." />
        <Button type="submit">Send</Button>
      </Form>,
    )
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(sent).not.toHaveBeenCalled()
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Ada')
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Hello')
    // gone while the message still has focus: the click on Send no longer moves the button
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus()
    expect(screen.queryByText('Write a message.')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Message' })).not.toHaveAttribute('aria-invalid')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(sent).toHaveBeenCalledTimes(1)
  })

  it('types into the input', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<TextField label="Name" onChange={onChange} />)
    await user.type(screen.getByRole('textbox'), 'Ada')
    expect(onChange).toHaveBeenLastCalledWith('Ada')
  })

  it('TextArea is a labelled multi-line input', async () => {
    const { container } = render(<TextArea label="Message" rows={5} />)
    expect(screen.getByRole('textbox', { name: 'Message' }).tagName).toBe('TEXTAREA')
    await expectNoAxeViolations(container)
  })
})

describe('Select', () => {
  const renderSelect = (onChange = vi.fn()) =>
    render(
      <Select label="Plan" placeholder="Choose a plan" onChange={onChange}>
        <SelectItem id="free">Free</SelectItem>
        <SelectItem id="team">Team</SelectItem>
        <SelectItem id="business">Business</SelectItem>
      </Select>,
    )

  it('opens from the keyboard, picks with the arrows and returns focus', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = renderSelect(onChange)
    await expectNoAxeViolations(container)
    await user.tab()
    const trigger = screen.getByRole('button', { name: /Plan/ })
    expect(trigger).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    const listbox = await screen.findByRole('listbox')
    await expectNoAxeViolations(document.body)
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith('team')
    expect(listbox).not.toBeInTheDocument()
    expect(trigger).toHaveTextContent('Team')
    // React Aria gives focus back a moment after the list closes, as with the other popups' tests
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('opens on click and closes on Escape', async () => {
    const user = userEvent.setup()
    renderSelect()
    await user.click(screen.getByRole('button', { name: /Plan/ }))
    const listbox = await screen.findByRole('listbox')
    expect(within(listbox).getAllByRole('option')).toHaveLength(3)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})

describe('Checkbox', () => {
  it('toggles with a click and with Space', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(<Checkbox onChange={onChange}>Email me updates</Checkbox>)
    const box = screen.getByRole('checkbox', { name: 'Email me updates' })
    await user.click(screen.getByText('Email me updates'))
    expect(box).toBeChecked()
    await user.keyboard(' ')
    expect(box).not.toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(2)
    await expectNoAxeViolations(container)
  })

  it('shows the indeterminate state', () => {
    render(<Checkbox isIndeterminate>Select all</Checkbox>)
    expect(screen.getByRole('checkbox')).toHaveProperty('indeterminate', true)
  })

  it('CheckboxGroup reports the chosen values', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <CheckboxGroup label="Notify me about" onChange={onChange}>
        <Checkbox value="comments">Comments</Checkbox>
        <Checkbox value="mentions">Mentions</Checkbox>
      </CheckboxGroup>,
    )
    expect(screen.getByRole('group', { name: 'Notify me about' })).toBeInTheDocument()
    await user.click(screen.getByText('Mentions'))
    expect(onChange).toHaveBeenLastCalledWith(['mentions'])
    await expectNoAxeViolations(container)
  })
})

describe('RadioGroup', () => {
  it('moves the choice with the arrow keys', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <RadioGroup label="Billing" defaultValue="monthly" onChange={onChange}>
        <Radio value="monthly">Monthly</Radio>
        <Radio value="yearly">Yearly</Radio>
      </RadioGroup>,
    )
    expect(screen.getByRole('radiogroup', { name: 'Billing' })).toBeInTheDocument()
    await user.tab()
    expect(screen.getByRole('radio', { name: 'Monthly' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Yearly' })).toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith('yearly')
    await expectNoAxeViolations(container)
  })
})

describe('Switch', () => {
  it('is a switch that Space turns on', async () => {
    const user = userEvent.setup()
    const { container } = render(<Switch>Dark mode</Switch>)
    const sw = screen.getByRole('switch', { name: 'Dark mode' })
    await user.tab()
    await user.keyboard(' ')
    expect(sw).toBeChecked()
    await expectNoAxeViolations(container)
  })
})

describe('SearchField', () => {
  it('is a searchbox that Escape clears and Enter submits', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const { container } = render(<SearchField label="Search orders" onSubmit={onSubmit} />)
    const box = screen.getByRole('searchbox', { name: 'Search orders' })
    await user.click(box)
    await user.keyboard('invoice{Enter}')
    expect(onSubmit).toHaveBeenCalledWith('invoice')
    expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
    await user.keyboard('{Escape}')
    expect(box).toHaveValue('')
  })

  it('takes an aria-label when there is no visible label, and a clear label', async () => {
    const user = userEvent.setup()
    render(<SearchField aria-label="Search" clearLabel="Empty the search" defaultValue="x" />)
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('x')
    await user.click(screen.getByRole('button', { name: 'Empty the search' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })
})
