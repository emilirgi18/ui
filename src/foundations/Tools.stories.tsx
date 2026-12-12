import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from './Button.js'
import { Kbd } from './Kbd.js'
import { ToggleButton } from './ToggleButton.js'
import { Toolbar, ToolbarGroup, ToolbarSeparator } from './Toolbar.js'

const meta = { title: 'Foundations/Toolbar, ToggleButton, Kbd', component: Toolbar } satisfies Meta<
  typeof Toolbar
>
export default meta
type Story = StoryObj<typeof meta>

const Glyph = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 16 16"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
  >
    <path d={d} />
  </svg>
)
const BOLD = 'M5 3h4a2.5 2.5 0 0 1 0 5H5zM5 8h5a2.5 2.5 0 0 1 0 5H5z'
const ITALIC = 'M7 3h5M4 13h5M10 3 6 13'
const LIST = 'M6 4h7M6 8h7M6 12h7M3 4h0M3 8h0M3 12h0'

export const Formatting: Story = {
  render: () => (
    <Toolbar aria-label="Formatting">
      <ToolbarGroup aria-label="Style">
        <ToggleButton variant="ghost" size="sm" icon={<Glyph d={BOLD} />} label="Bold" defaultSelected />
        <ToggleButton variant="ghost" size="sm" icon={<Glyph d={ITALIC} />} label="Italic" />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Lists">
        <ToggleButton variant="ghost" size="sm" icon={<Glyph d={LIST} />} label="Bulleted list" />
      </ToolbarGroup>
      <ToolbarSeparator />
      <Button variant="ghost" size="sm">
        Insert link
      </Button>
    </Toolbar>
  ),
}

export const Vertical: Story = {
  render: () => (
    <Toolbar aria-label="Tools" orientation="vertical" className="w-max">
      <ToggleButton variant="ghost" icon={<Glyph d={BOLD} />} label="Bold" />
      <ToggleButton variant="ghost" icon={<Glyph d={ITALIC} />} label="Italic" />
      <ToolbarSeparator />
      <ToggleButton variant="ghost" icon={<Glyph d={LIST} />} label="Bulleted list" />
    </Toolbar>
  ),
}

function FilterToggles() {
  const [archived, setArchived] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleButton isSelected={archived} onChange={setArchived}>
        Show archived
      </ToggleButton>
      <ToggleButton size="sm" defaultSelected>
        Unpaid only
      </ToggleButton>
      <ToggleButton isDisabled>Overdue</ToggleButton>
    </div>
  )
}

export const Toggles: Story = { name: 'ToggleButton', render: () => <FilterToggles /> }

export const Keys: Story = {
  name: 'Kbd',
  render: () => (
    <p className="text-body text-ink">
      Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search, or <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> on Windows and Linux.
    </p>
  ),
}
