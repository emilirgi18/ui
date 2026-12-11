import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { TextLink } from './TextLink.js'

describe('TextLink', () => {
  it('is an underlined link in a sentence', async () => {
    const { container } = render(
      <p>
        Read <TextLink href="/about">the story</TextLink>.
      </p>,
    )
    const link = screen.getByRole('link', { name: 'the story' })
    expect(link.className).toContain('link-underline')
    await expectNoAxeViolations(container)
  })

  it('puts the underline on the words when it has an arrow', () => {
    const { container } = render(
      <TextLink href="/work" arrow>
        See the work
      </TextLink>,
    )
    expect(container.querySelector('a > .link-underline')).toHaveTextContent('See the work')
    expect(container.querySelector('[data-slot="arrow"]')).not.toBeNull()
  })

  it('opens an external link safely and says so', () => {
    render(
      <TextLink href="https://example.com" external newTabLabel="new tab">
        GitHub
      </TextLink>,
    )
    const link = screen.getByRole('link', { name: 'GitHub, new tab' })
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
