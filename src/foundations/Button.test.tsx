import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Button, ButtonLink, IconButton } from './Button.js'
import { buttonProps } from './buttonStyles.js'

describe('Button', () => {
  it('is a button with its label and the button slot', async () => {
    const { container } = render(<Button>Save changes</Button>)
    const button = screen.getByRole('button', { name: 'Save changes' })
    expect(button).toHaveAttribute('data-slot', 'button')
    expect(button).toHaveAttribute('type', 'button')
    await expectNoAxeViolations(container)
  })

  it('fires onPress from a click, Enter and Space', async () => {
    const onPress = vi.fn()
    const user = userEvent.setup()
    render(<Button onPress={onPress}>Save</Button>)
    await user.click(screen.getByRole('button'))
    await user.tab()
    await user.tab({ shift: true })
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onPress).toHaveBeenCalledTimes(3)
  })

  it('does nothing when disabled', async () => {
    const onPress = vi.fn()
    const user = userEvent.setup()
    render(
      <Button isDisabled onPress={onPress}>
        Save
      </Button>,
    )
    await user.click(screen.getByRole('button'))
    expect(onPress).not.toHaveBeenCalled()
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('shows a spinner and blocks presses while pending', async () => {
    const onPress = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <Button isPending onPress={onPress}>
        Save
      </Button>,
    )
    await user.click(screen.getByRole('button'))
    expect(onPress).not.toHaveBeenCalled()
    expect(container.querySelector('[data-slot="spinner"]')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-pending', 'true')
    await expectNoAxeViolations(container)
  })

  it('takes the variant and size, and lets the consumer class win', () => {
    render(
      <Button variant="secondary" size="sm" className="px-8">
        Edit
      </Button>,
    )
    const button = screen.getByRole('button')
    expect(button.className).toContain('border-line-strong')
    expect(button.className).toContain('h-9')
    expect(button.className).toContain('px-8')
    expect(button.className).not.toContain('px-3')
  })
})

describe('ButtonLink', () => {
  it('is a link with the button look', () => {
    render(<ButtonLink href="/pricing">See the pricing</ButtonLink>)
    const link = screen.getByRole('link', { name: 'See the pricing' })
    expect(link).toHaveAttribute('href', '/pricing')
    expect(link.className).toContain('bg-action')
  })

  it('opens an external link safely and says so', async () => {
    const { container } = render(
      <ButtonLink href="https://example.com" external>
        Read the docs
      </ButtonLink>,
    )
    const link = screen.getByRole('link', { name: 'Read the docs, opens in a new tab' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    await expectNoAxeViolations(container)
  })
})

describe('IconButton', () => {
  it('is named by its label', async () => {
    const { container } = render(
      <IconButton label="Close">
        <svg aria-hidden="true" />
      </IconButton>,
    )
    expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute('data-slot', 'icon-button')
    await expectNoAxeViolations(container)
  })
})

describe('buttonProps', () => {
  it('gives any element the button look and the motion slot', () => {
    const props = buttonProps({ variant: 'ghost', className: 'w-full' })
    expect(props['data-slot']).toBe('button')
    expect(props.className).toContain('hovered:bg-surface-2')
    expect(props.className).toContain('w-full')
  })
})
