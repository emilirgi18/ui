import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { AppHeader } from '../navigation/AppHeader.js'
import { PlusIcon, SearchIcon } from '../lib/icons.js'
import { CommandPalette, CommandPaletteTrigger, type CommandSection } from './CommandPalette.js'

const meta = { title: 'Overlays/CommandPalette', component: CommandPalette } satisfies Meta<
  typeof CommandPalette
>
export default meta
type Story = StoryObj<typeof meta>

function sectionsFor(onRun: (what: string) => void): CommandSection[] {
  return [
    {
      id: 'pages',
      title: 'Pages',
      items: [
        {
          id: 'invoices',
          label: 'Invoices',
          keywords: ['bills'],
          icon: <SearchIcon />,
          onAction: () => onRun('Invoices'),
        },
        {
          id: 'clients',
          label: 'Clients',
          keywords: ['customers'],
          icon: <SearchIcon />,
          onAction: () => onRun('Clients'),
        },
        { id: 'reports', label: 'Reports', icon: <SearchIcon />, onAction: () => onRun('Reports') },
        {
          id: 'settings',
          label: 'Settings',
          keywords: ['preferences'],
          icon: <SearchIcon />,
          onAction: () => onRun('Settings'),
        },
      ],
    },
    {
      id: 'actions',
      title: 'Actions',
      items: [
        {
          id: 'new-invoice',
          label: 'New invoice',
          keys: ['N'],
          icon: <PlusIcon />,
          onAction: () => onRun('New invoice'),
        },
        {
          id: 'new-client',
          label: 'New client',
          keys: ['⇧', 'N'],
          icon: <PlusIcon />,
          onAction: () => onRun('New client'),
        },
        { id: 'export', label: 'Export to CSV', isDisabled: true },
      ],
    },
  ]
}

function InHeader() {
  const [ran, setRan] = useState('nothing yet')
  return (
    <div className="grid gap-6">
      <AppHeader
        brand={{ name: 'Ledger' }}
        search={
          <CommandPalette sections={sectionsFor(setRan)}>
            <CommandPaletteTrigger label="Search or jump to" />
          </CommandPalette>
        }
      />
      <p className="px-4 text-small text-muted">
        Press Ctrl K (⌘K on a Mac) or the field. Ran: <span className="text-ink">{ran}</span>
      </p>
    </div>
  )
}

export const Header: Story = { args: { sections: [] }, render: () => <InHeader /> }

export const Open: Story = {
  args: { sections: [] },
  render: () => (
    <CommandPalette sections={sectionsFor(() => {})} defaultOpen shortcut={null}>
      <CommandPaletteTrigger />
    </CommandPalette>
  ),
}
