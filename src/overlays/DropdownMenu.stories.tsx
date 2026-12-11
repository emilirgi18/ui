import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../foundations/Button.js'
import {
  DropdownMenu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  SubmenuTrigger,
} from './DropdownMenu.js'

const meta = { title: 'Overlays/DropdownMenu', component: DropdownMenu } satisfies Meta<typeof DropdownMenu>
export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {
  render: () => (
    <div className="h-80">
      <MenuTrigger defaultOpen>
        <Button variant="secondary">Actions</Button>
        <DropdownMenu>
          <MenuSection title="Project">
            <MenuItem shortcut="F2">Rename</MenuItem>
            <MenuItem shortcut="⌘D">Duplicate</MenuItem>
            <SubmenuTrigger>
              <MenuItem>Move to</MenuItem>
              <DropdownMenu placement="end top">
                <MenuItem>Design</MenuItem>
                <MenuItem>Engineering</MenuItem>
              </DropdownMenu>
            </SubmenuTrigger>
          </MenuSection>
          <MenuSeparator />
          <MenuItem tone="danger">Delete</MenuItem>
        </DropdownMenu>
      </MenuTrigger>
    </div>
  ),
}

export const Selection: Story = {
  render: () => (
    <div className="h-48">
      <MenuTrigger defaultOpen>
        <Button variant="ghost">Sort</Button>
        <DropdownMenu selectionMode="single" defaultSelectedKeys={['new']}>
          <MenuItem id="new">Newest first</MenuItem>
          <MenuItem id="old">Oldest first</MenuItem>
          <MenuItem id="name">By name</MenuItem>
        </DropdownMenu>
      </MenuTrigger>
    </div>
  ),
}
