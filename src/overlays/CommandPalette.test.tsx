import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Dialog, DialogTrigger } from './Dialog.js'
import { Button } from '../foundations/Button.js'
import { CommandPalette, CommandPaletteTrigger, type CommandSection } from './CommandPalette.js'

function sections(onNew = vi.fn()): CommandSection[] {
  return [
    {
      id: 'pages',
      title: 'Pages',
      items: [
        { id: 'invoices', label: 'Invoices', keywords: ['bills'], href: '/invoices' },
        { id: 'clients', label: 'Clients', href: '/clients' },
        { id: 'reports', label: 'Résumé of the year', href: '/reports' },
      ],
    },
    {
      id: 'actions',
      title: 'Actions',
      items: [{ id: 'new', label: 'New invoice', keys: ['N'], onAction: onNew }],
    },
  ]
}

describe('CommandPalette', () => {
  it('opens from its trigger with focus in the search, filters by label, keyword and accent', async () => {
    const user = userEvent.setup()
    render(
      <CommandPalette sections={sections()}>
        <CommandPaletteTrigger />
      </CommandPalette>,
    )
    const trigger = screen.getByRole('button', { name: 'Search' })
    await user.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Command palette' })
    const search = within(dialog).getByRole('searchbox', { name: 'Search pages and actions' })
    expect(search).toHaveFocus()

    await user.keyboard('bill')
    expect(
      within(dialog)
        .getAllByRole('menuitem')
        .map((i) => i.textContent),
    ).toEqual(['Invoices'])
    await user.clear(search)
    await user.keyboard('resume')
    expect(within(dialog).getByRole('menuitem', { name: 'Résumé of the year' })).toBeInTheDocument()
    await user.keyboard('zzz')
    expect(within(dialog).getByText('No results for “resumezzz”')).toBeInTheDocument()
  })

  it('runs an action with Enter, closes and gives focus back', async () => {
    const user = userEvent.setup()
    const onNew = vi.fn()
    render(
      <CommandPalette sections={sections(onNew)}>
        <CommandPaletteTrigger />
      </CommandPalette>,
    )
    const trigger = screen.getByRole('button', { name: 'Search' })
    await user.click(trigger)
    await user.keyboard('new')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onNew).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('keeps the key hint out of the item’s name and describes it instead', async () => {
    const user = userEvent.setup()
    render(<CommandPalette sections={sections()} defaultOpen />)
    const item = await screen.findByRole('menuitem', { name: 'New invoice' })
    expect(item).toHaveAccessibleDescription('N')
    await user.keyboard('{Escape}')
  })

  it('clears the text on the first Escape and closes on the second', async () => {
    const user = userEvent.setup()
    render(<CommandPalette sections={sections()} defaultOpen />)
    const search = await screen.findByRole('searchbox')
    await user.keyboard('cli')
    await user.keyboard('{Escape}')
    expect(search).toHaveValue('')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('toggles on Ctrl K off Apple devices, and not inside another dialog', async () => {
    const user = userEvent.setup()
    render(
      <>
        <CommandPalette sections={sections()} />
        <DialogTrigger>
          <Button>Edit</Button>
          <Dialog title="Edit client">Form</Dialog>
        </DialogTrigger>
      </>,
    )
    await user.keyboard('{Control>}k{/Control}')
    expect(await screen.findByRole('dialog', { name: 'Command palette' })).toBeInTheDocument()
    await user.keyboard('{Control>}k{/Control}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Command palette' })).toBeNull())

    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await screen.findByRole('dialog', { name: 'Edit client' })
    await user.keyboard('{Control>}k{/Control}')
    expect(screen.queryByRole('dialog', { name: 'Command palette' })).toBeNull()
  })

  it('takes the physical K on a layout that types another letter there', async () => {
    render(<CommandPalette sections={sections()} />)
    fireEvent.keyDown(document, { key: 'л', code: 'KeyK', ctrlKey: true })
    expect(await screen.findByRole('dialog', { name: 'Command palette' })).toBeInTheDocument()
  })

  it('has no shortcut with shortcut={null}', async () => {
    const user = userEvent.setup()
    render(
      <CommandPalette sections={sections()} shortcut={null}>
        <CommandPaletteTrigger label="Find" />
      </CommandPalette>,
    )
    await user.keyboard('{Control>}k{/Control}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Find' }).querySelector('kbd')).toBeNull()
  })

  it('passes axe while open', async () => {
    render(
      <CommandPalette sections={sections()} defaultOpen>
        <CommandPaletteTrigger />
      </CommandPalette>,
    )
    await screen.findByRole('dialog')
    await expectNoAxeViolations(document.body)
  })
})
