import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { HelpHome } from './HelpHome.js'

const topics = [
  {
    id: 'book',
    title: 'Booking a class',
    href: '/help/booking',
    description: 'Times, places, changes.',
    count: 12,
  },
  { id: 'pay', title: 'Paying', href: '/help/paying', count: 1 },
  { id: 'gift', title: 'Gift cards', href: '/help/gifts' },
]

describe('HelpHome', () => {
  it('puts the title, the topics as one link each and the popular articles in order', async () => {
    const { container } = render(
      <HelpHome
        title="How can we help?"
        intro="Answers about classes, the shop and your account."
        search={<form role="search" aria-label="Help" />}
        topics={topics}
        popular={[{ title: 'Can I move my class?', href: '/help/move' }]}
        contact={<p>Still stuck? Write to hello@savi.example.</p>}
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'How can we help?' })).toBeInTheDocument()
    expect(screen.getByRole('search', { name: 'Help' })).toBeInTheDocument()
    const cards = container.querySelectorAll('[data-slot=help-topic]')
    expect(cards).toHaveLength(3)
    // one link per card, named by its title alone
    expect(within(cards[0] as HTMLElement).getAllByRole('link')).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Booking a class' })).toHaveAttribute('href', '/help/booking')
    expect(screen.getByRole('heading', { level: 3, name: 'Booking a class' })).toBeInTheDocument()
    expect(cards[0]).toHaveTextContent('12 articles')
    expect(cards[1]).toHaveTextContent('1 article')
    expect(cards[2]!.textContent).not.toMatch(/article/)
    expect(screen.getByRole('heading', { level: 2, name: 'Popular articles' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Can I move my class/ })).toHaveAttribute('href', '/help/move')
    expect(screen.getByText(/Still stuck/)).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('moves every heading down a level under the page’s own h1, and takes labels', () => {
    render(
      <HelpHome
        title="Hilfe"
        titleLevel={2}
        topics={topics.slice(0, 1)}
        locale="de-DE"
        labels={{ topics: 'Themen', count: { one: '{count} Artikel', other: '{count} Artikel' } }}
      />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Hilfe' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Themen' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 4, name: 'Booking a class' })).toBeInTheDocument()
    expect(screen.getByText('12 Artikel')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Popular articles' })).toBeNull()
  })

  it('blocks javascript: URLs', () => {
    render(<HelpHome title="Help" topics={[{ id: 'x', title: 'X', href: 'javascript:alert(1)' }]} />)
    expect(screen.getByRole('link').getAttribute('href')).not.toMatch(/alert/)
  })
})
