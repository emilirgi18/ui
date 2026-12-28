import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { PlusIcon, SearchIcon } from '../lib/icons.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { AppHeader } from './AppHeader.js'
import { AppShell } from './AppShell.js'
import { BottomNav, currentItemId, type BottomNavItem } from './BottomNav.js'
import { SideNav } from './SideNav.js'

const items: BottomNavItem[] = [
  { id: 'home', label: 'Home', href: '/', icon: <SearchIcon /> },
  { id: 'orders', label: 'Orders', href: '/orders', icon: <PlusIcon />, badge: 3 },
  { id: 'invoices', label: 'Invoices', href: '/invoices', icon: <PlusIcon /> },
]

describe('currentItemId', () => {
  it('takes the item covering the most path segments', () => {
    expect(currentItemId(items, '/orders/123')).toBe('orders')
    expect(currentItemId(items, '/orders?page=2#top')).toBe('orders')
    expect(currentItemId(items, '/orders/')).toBe('orders')
    expect(currentItemId(items, '/ordersx')).toBe('home')
    expect(currentItemId(items, '/')).toBe('home')
    expect(currentItemId(items, 'https://app.example/invoices/7')).toBe('invoices')
    expect(currentItemId(items.slice(1), '/settings')).toBeUndefined()
    expect(currentItemId(items, undefined)).toBeUndefined()
  })

  it("reads a hash route as its fragment's path", () => {
    const hashed = items.map((item) => ({ ...item, href: `#${item.href}` }))
    expect(currentItemId(hashed, '#/orders/123')).toBe('orders')
    expect(currentItemId(hashed, '#/invoices?page=2')).toBe('invoices')
    expect(currentItemId(hashed, '#/')).toBe('home')
    expect(currentItemId(hashed, '#')).toBe('home')
    expect(currentItemId(hashed, '#/settings')).toBe('home')
  })
})

describe('BottomNav', () => {
  function Shell() {
    return (
      <AppShell
        header={<AppHeader brand={{ name: 'Ledger' }} />}
        nav={<SideNav items={[{ id: 'settings', label: 'Settings', href: '/settings' }]} />}
        bottomNav={<BottomNav items={items} currentHref="/orders/123" more="Menu" />}
      >
        <h1>Orders</h1>
      </AppShell>
    )
  }

  it('marks the current page, reads the count, and its More slot opens the drawer', async () => {
    const user = userEvent.setup()
    const { container } = render(<Shell />)
    const nav = screen.getByRole('navigation', { name: 'Main pages' })
    const orders = within(nav).getByRole('link', { name: 'Orders, 3 new' })
    expect(orders).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
    expect(container.querySelector('main')!.className).toMatch(/max-md:pb-/)

    const more = within(nav).getByRole('button', { name: 'Menu' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    await user.click(more)
    expect(await screen.findByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
  })

  it('has no More slot outside AppShell, and passes axe', async () => {
    const { container } = render(<BottomNav items={items} currentHref="/" more="Menu" label="Pages" />)
    const nav = screen.getByRole('navigation', { name: 'Pages' })
    expect(within(nav).queryByRole('button')).toBeNull()
    expect(within(nav).getAllByRole('link')).toHaveLength(3)
    await expectNoAxeViolations(container)
  })

  it('caps a large count and takes its own wording', () => {
    render(
      <BottomNav
        items={[{ ...items[1]!, badge: 140 }]}
        labels={{ badge: (count) => `${count} nouvelles` }}
      />,
    )
    const link = screen.getByRole('link', { name: 'Orders, 140 nouvelles' })
    expect(link).toHaveTextContent('99+')
  })
})
