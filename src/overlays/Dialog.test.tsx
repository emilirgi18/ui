import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Button } from '../foundations/Button.js'
import { TextField } from '../forms/TextField.js'
import { Dialog, DialogFooter, DialogTrigger, Drawer } from './Dialog.js'

describe('Dialog', () => {
  function Example({ onDelete = vi.fn() }) {
    return (
      <DialogTrigger>
        <Button>Rename</Button>
        <Dialog title="Rename project">
          {({ close }) => (
            <>
              <TextField label="Name" defaultValue="Atlas" />
              <DialogFooter>
                <Button variant="ghost" onPress={close}>
                  Cancel
                </Button>
                <Button
                  onPress={() => {
                    onDelete()
                    close()
                  }}
                >
                  Save
                </Button>
              </DialogFooter>
            </>
          )}
        </Dialog>
      </DialogTrigger>
    )
  }

  it('opens named by its title, takes focus and keeps Tab inside', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Rename' }))
    const dialog = await screen.findByRole('dialog', { name: 'Rename project' })
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
    await expectNoAxeViolations(document.body)
    for (let i = 0; i < 6; i++) {
      await user.tab()
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    }
  })

  it('closes on Escape and returns focus to its trigger', async () => {
    const user = userEvent.setup()
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Rename' })
    await user.click(trigger)
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('closes from its close button and from a footer action', async () => {
    const onDelete = vi.fn()
    const user = userEvent.setup()
    render(<Example onDelete={onDelete} />)
    await user.click(screen.getByRole('button', { name: 'Rename' }))
    await user.click(await screen.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Rename' }))
    await user.click(await screen.findByRole('button', { name: 'Save' }))
    expect(onDelete).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('as an alertdialog has no close button and ignores a click outside', async () => {
    const user = userEvent.setup()
    render(
      <DialogTrigger>
        <Button variant="danger">Delete</Button>
        <Dialog title="Delete this project?" role="alertdialog" size="sm">
          {({ close }) => (
            <DialogFooter>
              <Button variant="ghost" onPress={close}>
                Keep it
              </Button>
              <Button variant="danger" onPress={close}>
                Delete project
              </Button>
            </DialogFooter>
          )}
        </Dialog>
      </DialogTrigger>,
    )
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete this project?' })
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
    await user.click(document.body)
    expect(dialog).toBeInTheDocument()
    await expectNoAxeViolations(document.body)
  })
})

describe('Drawer', () => {
  it('slides from its side, holds a footer and closes on Escape', async () => {
    const user = userEvent.setup()
    render(
      <DialogTrigger>
        <Button variant="secondary">Filters</Button>
        <Drawer
          title="Filters"
          side="left"
          footer={({ close }) => <Button onPress={close}>Show results</Button>}
        >
          <p>Filter controls</p>
        </Drawer>
      </DialogTrigger>,
    )
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const dialog = await screen.findByRole('dialog', { name: 'Filters' })
    expect(document.querySelector('[data-slot="drawer"]')).toHaveAttribute('data-side', 'left')
    expect(screen.getByRole('button', { name: 'Show results' })).toBeInTheDocument()
    await expectNoAxeViolations(document.body)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
  })
})
