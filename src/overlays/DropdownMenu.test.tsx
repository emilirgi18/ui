import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Button } from '../foundations/Button.js'
import { DropdownMenu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from './DropdownMenu.js'

function Example({ onAction = vi.fn() }) {
  return (
    <MenuTrigger>
      <Button variant="secondary">Actions</Button>
      <DropdownMenu onAction={onAction}>
        <MenuSection title="File">
          <MenuItem id="rename" shortcut="F2">
            Rename
          </MenuItem>
          <MenuItem id="duplicate">Duplicate</MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="delete" tone="danger">
          Delete
        </MenuItem>
      </DropdownMenu>
    </MenuTrigger>
  )
}

describe('DropdownMenu', () => {
  it('opens from the keyboard, moves with the arrows and acts on Enter', async () => {
    const onAction = vi.fn()
    const user = userEvent.setup()
    render(<Example onAction={onAction} />)
    await user.tab()
    await user.keyboard('{Enter}')
    const menu = await screen.findByRole('menu')
    expect(screen.getByRole('menuitem', { name: /Rename/ })).toHaveFocus()
    await expectNoAxeViolations(document.body)
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onAction.mock.calls[0]?.[0]).toBe('delete')
    await waitFor(() => expect(menu).not.toBeInTheDocument())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus())
  })

  it('jumps by typing and closes on Escape', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Actions' }))
    await screen.findByRole('menu')
    await user.keyboard('du')
    expect(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('shows a check on the chosen item in a selection menu', async () => {
    const user = userEvent.setup()
    render(
      <MenuTrigger>
        <Button variant="ghost">Sort</Button>
        <DropdownMenu selectionMode="single" defaultSelectedKeys={['new']}>
          <MenuItem id="new">Newest first</MenuItem>
          <MenuItem id="old">Oldest first</MenuItem>
        </DropdownMenu>
      </MenuTrigger>,
    )
    await user.click(screen.getByRole('button', { name: 'Sort' }))
    expect(await screen.findByRole('menuitemradio', { name: 'Newest first' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })
})
