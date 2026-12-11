import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Button } from '../foundations/Button.js'
import { Popover, PopoverTrigger } from './Popover.js'
import { Tooltip, TooltipTrigger } from './Tooltip.js'

describe('Popover', () => {
  it('opens on press, takes focus, closes on Escape and returns focus', async () => {
    const user = userEvent.setup()
    render(
      <PopoverTrigger>
        <Button variant="secondary">Share</Button>
        <Popover title="Share this page" showArrow>
          <input aria-label="Link" defaultValue="https://example.com" />
        </Popover>
      </PopoverTrigger>,
    )
    const trigger = screen.getByRole('button', { name: 'Share' })
    await user.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Share this page' })
    expect(dialog).toBeInTheDocument()
    await expectNoAxeViolations(document.body)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(trigger).toHaveFocus())
  })
})

describe('Tooltip', () => {
  it('shows on keyboard focus and describes its trigger', async () => {
    const user = userEvent.setup()
    render(
      <TooltipTrigger>
        <Button variant="ghost">Export</Button>
        <Tooltip>Download a CSV</Tooltip>
      </TooltipTrigger>,
    )
    await user.tab()
    const tip = await screen.findByRole('tooltip')
    expect(tip).toHaveTextContent('Download a CSV')
    expect(screen.getByRole('button', { name: 'Export' })).toHaveAccessibleDescription('Download a CSV')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })
})
