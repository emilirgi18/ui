import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Disclosure, DisclosureGroup } from './Disclosure.js'
import { SkipLink } from './SkipLink.js'

describe('Disclosure', () => {
  it('is a button in a heading that opens its panel by keyboard', async () => {
    const user = userEvent.setup()
    const onExpandedChange = vi.fn()
    const { container } = render(
      <Disclosure title="Shipping" onExpandedChange={onExpandedChange}>
        Orders leave the same day.
      </Disclosure>,
    )
    const button = screen.getByRole('button', { name: 'Shipping' })
    expect(button.closest('h3')).not.toBeNull()
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Orders leave the same day.').closest('[hidden]')).not.toBeNull()
    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(onExpandedChange).toHaveBeenLastCalledWith(true)
    expect(screen.getByText('Orders leave the same day.').closest('[hidden]')).toBeNull()
    await expectNoAxeViolations(container)
    await user.keyboard(' ')
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('takes the heading level', () => {
    render(
      <Disclosure title="Returns" headingLevel={2}>
        x
      </Disclosure>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Returns' })).toBeInTheDocument()
  })
})

describe('DisclosureGroup', () => {
  it('opens one at a time unless several are allowed', async () => {
    const user = userEvent.setup()
    const { container, rerender } = render(
      <DisclosureGroup defaultExpandedKeys={['a']}>
        <Disclosure id="a" title="First">
          One
        </Disclosure>
        <Disclosure id="b" title="Second">
          Two
        </Disclosure>
      </DisclosureGroup>,
    )
    const first = screen.getByRole('button', { name: 'First' })
    const second = screen.getByRole('button', { name: 'Second' })
    expect(first).toHaveAttribute('aria-expanded', 'true')
    await user.click(second)
    expect(second).toHaveAttribute('aria-expanded', 'true')
    expect(first).toHaveAttribute('aria-expanded', 'false')
    await expectNoAxeViolations(container)

    rerender(
      <DisclosureGroup allowsMultipleExpanded>
        <Disclosure id="c" title="Third">
          Three
        </Disclosure>
        <Disclosure id="d" title="Fourth">
          Four
        </Disclosure>
      </DisclosureGroup>,
    )
    await user.click(screen.getByRole('button', { name: 'Third' }))
    await user.click(screen.getByRole('button', { name: 'Fourth' }))
    expect(screen.getByRole('button', { name: 'Third' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Fourth' })).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('SkipLink', () => {
  it('is the first Tab stop and points at main', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <SkipLink />
        <a href="/elsewhere">Elsewhere</a>
        <main id="main" tabIndex={-1}>
          Page
        </main>
      </>,
    )
    await user.tab()
    const link = screen.getByRole('link', { name: 'Skip to content' })
    expect(link).toHaveFocus()
    expect(link).toHaveAttribute('href', '#main')
    await expectNoAxeViolations(container)
  })
})
