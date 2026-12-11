import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, IconButton } from '../foundations/Button.js'
import { TextField } from '../forms/TextField.js'
import { Popover, PopoverTrigger } from './Popover.js'
import { Tooltip, TooltipTrigger } from './Tooltip.js'

const meta = { title: 'Overlays/Popover and Tooltip', component: Popover } satisfies Meta<typeof Popover>
export default meta
type Story = StoryObj<typeof meta>

export const PopoverOpen: Story = {
  args: { children: null },
  render: () => (
    <div className="h-72">
      <PopoverTrigger defaultOpen>
        <Button variant="secondary">Share</Button>
        <Popover title="Share this page" showArrow placement="bottom start">
          <TextField label="Link" defaultValue="https://example.com/report" />
        </Popover>
      </PopoverTrigger>
    </div>
  ),
}

export const TooltipOpen: Story = {
  args: { children: null },
  render: () => (
    <div className="flex h-32 items-end gap-4">
      <TooltipTrigger defaultOpen>
        <IconButton label="Export" variant="secondary">
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 3v10M6 9l4 4 4-4M4 16h12" />
          </svg>
        </IconButton>
        <Tooltip>Download a CSV</Tooltip>
      </TooltipTrigger>
    </div>
  ),
}
