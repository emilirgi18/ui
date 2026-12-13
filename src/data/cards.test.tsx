import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from '../foundations/Button.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { Card, CardFooter, CardHeader } from './Card.js'
import { LinkCard } from './LinkCard.js'
import { ListCard } from './ListCard.js'
import { ProfileCard } from './ProfileCard.js'
import { SettingsCard } from './SettingsCard.js'
import { StatCard } from './StatCard.js'

describe('Card looks', () => {
  it('keeps today’s outlined look by default and marks each look', () => {
    const { container } = render(
      <>
        <Card>a</Card>
        <Card variant="filled">b</Card>
        <Card variant="raised" padding="sm">
          c
        </Card>
        <LinkCard href="/x" variant="filled">
          d
        </LinkCard>
      </>,
    )
    const [outline, filled, raised, link] = [...container.querySelectorAll('[data-slot="card"]')]
    expect(outline).toHaveAttribute('data-variant', 'outline')
    expect(outline).toHaveClass('border-line', 'bg-surface', 'p-(--card-pad)', '[--card-pad:1.5rem]')
    expect(filled).toHaveClass('bg-surface-2', 'border-transparent')
    expect(raised).toHaveClass('shadow-raised', '[--card-pad:1rem]')
    expect(link).toHaveAttribute('data-variant', 'filled')
    expect(link).toHaveClass('bg-surface-2')
  })

  it('gives a card a header with its action and a footer at the card’s edges', async () => {
    const { container } = render(
      <Card>
        <CardHeader
          title="Invoices"
          description="Last 30 days"
          action={<Button size="sm">Export</Button>}
          headingLevel={2}
        />
        <p>Body</p>
        <CardFooter>
          <a href="/invoices">See all invoices</a>
        </CardFooter>
      </Card>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Invoices' })).toBeInTheDocument()
    expect(screen.getByText('Last 30 days')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="card-footer"]')).toHaveClass(
      '-mx-(--card-pad)',
      'justify-end',
    )
    await expectNoAxeViolations(container)
  })
})

describe('ready-made cards', () => {
  it('StatCard: a figure with a link at its foot, not a card-sized link', async () => {
    const { container } = render(
      <StatCard
        label="Revenue"
        value="€48,200"
        change={{ value: '+12%', direction: 'up', tone: 'good' }}
        icon={<svg />}
        href="/reports/revenue"
        linkLabel="View report"
      />,
    )
    expect(container.querySelector('[data-slot="stat-card"]')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAccessibleName('View report')
    expect(container.querySelector('[aria-hidden="true"] svg')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('ProfileCard: stacked or in a row, the name as a heading that can link', async () => {
    const { container } = render(
      <>
        <ProfileCard name="Dana Reyes" role="Designer" meta={['Tallinn']} href="/people/dana" />
        <ProfileCard
          name="Mart Kask"
          role="Engineer"
          layout="row"
          headingLevel={4}
          actions={<Button size="sm">Message</Button>}
        />
      </>,
    )
    const [stacked, row] = [...container.querySelectorAll('[data-slot="profile-card"]')]
    expect(stacked).toHaveAttribute('data-layout', 'stacked')
    expect(row).toHaveAttribute('data-layout', 'row')
    expect(screen.getByRole('heading', { level: 3, name: 'Dana Reyes' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dana Reyes' })).toHaveAttribute('href', '/people/dana')
    expect(screen.getByRole('heading', { level: 4, name: 'Mart Kask' })).toBeInTheDocument()
    // the picture is decorative: the name is written beside it
    expect(stacked!.querySelector('[data-slot="avatar"]')).toHaveAttribute('aria-hidden', 'true')
    await expectNoAxeViolations(container)
  })

  it('SettingsCard: the control on the right, a danger tone for destructive settings', async () => {
    const { container } = render(
      <>
        <SettingsCard
          title="Weekly summary"
          description="Every Monday."
          control={<Button size="sm">Turn on</Button>}
        />
        <SettingsCard
          tone="danger"
          variant="filled"
          title="Delete the workspace"
          control={<Button size="sm">Delete</Button>}
        />
      </>,
    )
    const danger = container.querySelectorAll('[data-slot="settings-card"]')[1]!
    expect(danger).toHaveAttribute('data-tone', 'danger')
    expect(danger).toHaveClass('border-danger', 'bg-surface')
    // danger text on the filled ground fails contrast in dark: a danger card stays on the surface
    expect(danger).toHaveAttribute('data-variant', 'outline')
    expect(within(danger as HTMLElement).getByRole('heading')).toHaveClass('text-danger')
    await expectNoAxeViolations(container)
  })

  it('ListCard: rows that link, a link to the full list, and its empty text', async () => {
    const { container, rerender } = render(
      <ListCard
        title="Recent orders"
        items={[
          { id: '1', title: 'Order 1042', detail: 'Nordhaus', value: '€240', href: '/orders/1042' },
          { id: '2', title: 'Order 1041', detail: 'Lumi', value: '€90' },
        ]}
        seeAll={{ label: 'See all orders', href: '/orders' }}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Recent orders' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('link', { name: /Order 1042/ })).toHaveAttribute('href', '/orders/1042')
    expect(screen.getByRole('link', { name: 'See all orders' })).toHaveAttribute('href', '/orders')
    await expectNoAxeViolations(container)
    rerender(<ListCard title="Recent orders" items={[]} empty="No orders yet" />)
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.getByText('No orders yet')).toBeInTheDocument()
  })
})
