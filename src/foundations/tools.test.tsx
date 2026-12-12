import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Button } from './Button.js'
import { Kbd } from './Kbd.js'
import { ToggleButton } from './ToggleButton.js'
import { Toolbar, ToolbarGroup, ToolbarSeparator } from './Toolbar.js'

const Bold = () => <svg data-testid="bold" />

describe('Kbd', () => {
  it('renders a kbd element with what it is given', () => {
    render(
      <p>
        Press <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </p>,
    )
    const keys = document.querySelectorAll('kbd[data-slot="kbd"]')
    expect([...keys].map((k) => k.textContent)).toEqual(['⌘', 'K'])
  })
})

describe('ToggleButton', () => {
  it('toggles aria-pressed with Space, Enter and a click', async () => {
    const user = userEvent.setup()
    render(<ToggleButton>Show archived</ToggleButton>)
    const button = screen.getByRole('button', { name: 'Show archived' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard(' ')
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveAttribute('data-selected', 'true')
    await user.keyboard('{Enter}')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    await user.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
  })

  it('is named by label when it shows only an icon', async () => {
    const { container } = render(<ToggleButton icon={<Bold />} label="Bold" defaultSelected />)
    const button = screen.getByRole('button', { name: 'Bold' })
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button.dataset.slot).toBe('toggle-button')
    await expectNoAxeViolations(container)
  })

  it('can be controlled', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [on, setOn] = useState(false)
      return (
        <>
          <ToggleButton isSelected={on} onChange={setOn}>
            Filter
          </ToggleButton>
          <output>{on ? 'on' : 'off'}</output>
        </>
      )
    }
    render(<Controlled />)
    await user.click(screen.getByRole('button', { name: 'Filter' }))
    expect(screen.getByText('on')).toBeInTheDocument()
  })
})

describe('Toolbar', () => {
  function Formatting() {
    return (
      <Toolbar aria-label="Formatting">
        <ToolbarGroup aria-label="Style">
          <ToggleButton variant="ghost" icon={<Bold />} label="Bold" />
          <ToggleButton variant="ghost" icon={<Bold />} label="Italic" />
        </ToolbarGroup>
        <ToolbarSeparator />
        <Button variant="ghost">Insert link</Button>
      </Toolbar>
    )
  }

  it('moves between its controls with the arrow keys', async () => {
    const user = userEvent.setup()
    render(<Formatting />)
    expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Insert link' })).toHaveFocus()
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus()
  })

  it('groups controls and draws a separator across its direction', async () => {
    const { container } = render(<Formatting />)
    expect(screen.getByRole('group', { name: 'Style' })).toBeInTheDocument()
    const separator = container.querySelector('[data-slot="toolbar-separator"]')!
    expect(separator).toHaveAttribute('data-orientation', 'vertical')
    await expectNoAxeViolations(container)
  })
})
