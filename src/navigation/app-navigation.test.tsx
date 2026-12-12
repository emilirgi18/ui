import { act, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Cell, Column, Row, Table, TableBody, TableHeader } from '../data/Table.js'
import { Tag, TagGroup } from '../data/TagGroup.js'
import { ComboBox, ComboBoxItem } from '../forms/ComboBox.js'
import { CommandPalette } from '../overlays/CommandPalette.js'
import { Button } from '../foundations/Button.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { AppHeader } from './AppHeader.js'
import { AppShell } from './AppShell.js'
import { NavMenu, NavMenuGroup } from './NavMenu.js'
import { SideNav, type SideNavSection } from './SideNav.js'

function Products(props: { openOnHover?: boolean }) {
  return (
    <nav aria-label="Main">
      <NavMenu id="products" label="Products" href="/products" {...props}>
        <ul>
          <li>
            <a href="/products/boards">Boards</a>
          </li>
        </ul>
      </NavMenu>
      <a href="/about">About</a>
    </nav>
  )
}

describe('NavMenu', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps the word a link and opens its panel from the toggle by keyboard', async () => {
    const user = userEvent.setup()
    const { container } = render(<Products />)
    const toggle = screen.getByRole('button', { name: 'More in Products' })
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/products')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.tab()
    await user.tab()
    expect(toggle).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Boards' })).toBeVisible()
    await expectNoAxeViolations(container)
    await user.tab()
    expect(screen.getByRole('link', { name: 'Boards' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('closes when focus leaves it, on a click outside, and on a link in the panel', async () => {
    const user = userEvent.setup()
    render(<Products />)
    const toggle = screen.getByRole('button', { name: 'More in Products' })
    await user.click(toggle)
    await user.tab() // Boards
    await user.tab() // About: outside
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)
    await user.click(document.body)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)
    await user.click(screen.getByRole('link', { name: 'Boards' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes when a React Aria button outside it is pressed', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Products />
        <Button>Elsewhere</Button>
      </>,
    )
    const toggle = screen.getByRole('button', { name: 'More in Products' })
    await user.click(toggle)
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens on hover after 150ms and closes 300ms after the pointer leaves', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<Products />)
    const toggle = screen.getByRole('button', { name: 'More in Products' })
    const word = screen.getByRole('link', { name: 'Products' })
    await user.hover(word)
    act(() => vi.advanceTimersByTime(100))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    act(() => vi.advanceTimersByTime(60))
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.unhover(word)
    act(() => vi.advanceTimersByTime(250))
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    act(() => vi.advanceTimersByTime(60))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays open after a press when the pointer leaves, and ignores hover when turned off', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const { unmount } = render(<Products />)
    const toggle = screen.getByRole('button', { name: 'More in Products' })
    await user.click(toggle)
    await user.unhover(toggle)
    act(() => vi.advanceTimersByTime(1000))
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    unmount()

    render(<Products openOnHover={false} />)
    await user.hover(screen.getByRole('link', { name: 'Products' }))
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByRole('button', { name: 'More in Products' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('without href the word is the toggle; a group keeps one open', async () => {
    const user = userEvent.setup()
    render(
      <nav aria-label="Main">
        <NavMenuGroup>
          <NavMenu id="a" label="Products">
            <a href="/a">A</a>
          </NavMenu>
          <NavMenu id="b" label="Company">
            <a href="/b">B</a>
          </NavMenu>
        </NavMenuGroup>
      </nav>,
    )
    const products = screen.getByRole('button', { name: 'Products' })
    const company = screen.getByRole('button', { name: 'Company' })
    await user.click(products)
    expect(products).toHaveAttribute('aria-expanded', 'true')
    await user.click(company)
    expect(company).toHaveAttribute('aria-expanded', 'true')
    expect(products).toHaveAttribute('aria-expanded', 'false')
  })
})

const sections: SideNavSection[] = [
  {
    id: 'main',
    items: [
      { id: 'home', label: 'Home', href: '/' },
      { id: 'orders', label: 'Orders', href: '/orders', badge: <span>3</span> },
    ],
  },
  {
    id: 'billing',
    title: 'Billing',
    items: [
      {
        id: 'plans',
        label: 'Plans',
        children: [
          { id: 'team', label: 'Team', href: '/billing/plans/team' },
          { id: 'solo', label: 'Solo', href: '/billing/plans/solo' },
        ],
      },
      { id: 'invoices', label: 'Invoices', href: '/billing/invoices' },
    ],
  },
]

describe('SideNav', () => {
  it('marks the current page and opens the groups above it', async () => {
    const { container } = render(<SideNav sections={sections} currentHref="/billing/plans/team" />)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    const team = within(nav).getByRole('link', { name: 'Team' })
    expect(team).toHaveAttribute('aria-current', 'page')
    expect(team).toHaveAttribute('href', '/billing/plans/team')
    expect(within(nav).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
    expect(screen.getByText('Billing')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('opens and closes a group by keyboard and reports a link press', async () => {
    const user = userEvent.setup()
    const onNavigate = vi.fn()
    render(<SideNav sections={sections} currentHref="/orders" onNavigate={onNavigate} />)
    expect(screen.queryByRole('link', { name: 'Team' })).toBeNull()
    await user.tab()
    expect(screen.getByRole('link', { name: /Orders/ })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    const plans = screen.getByRole('row', { name: 'Plans' })
    expect(plans).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(plans).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Team' })).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}')
    expect(plans).toHaveAttribute('aria-expanded', 'false')
    await user.click(screen.getByRole('link', { name: 'Invoices' }))
    expect(onNavigate).toHaveBeenCalledWith('/billing/invoices')
  })

  it('opens the groups above a new current page', () => {
    const { rerender } = render(<SideNav sections={sections} currentHref="/" />)
    expect(screen.queryByRole('link', { name: 'Solo' })).toBeNull()
    rerender(<SideNav sections={sections} currentHref="/billing/plans/solo" />)
    expect(screen.getByRole('link', { name: 'Solo' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('AppShell and AppHeader', () => {
  function App() {
    return (
      <AppShell
        header={<AppHeader brand={{ name: 'Komune' }} actions={<button type="button">Account</button>} />}
        nav={<SideNav sections={sections} currentHref="/orders" />}
      >
        <h1>Orders</h1>
      </AppShell>
    )
  }

  it('starts with the skip link, labels the main landmark, and opens the sidebar in a drawer', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    await expectNoAxeViolations(container)

    const menu = screen.getByRole('button', { name: 'Menu' })
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    await user.click(menu)
    const drawer = screen.getByRole('dialog', { name: 'Menu' })
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    await user.click(within(drawer).getByRole('link', { name: 'Invoices' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(menu).toHaveAttribute('aria-expanded', 'false')
  })

  it('the drawer closes with Escape and focus returns to the menu button', async () => {
    const user = userEvent.setup()
    render(<App />)
    const menu = screen.getByRole('button', { name: 'Menu' })
    await user.click(menu)
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(menu).toHaveFocus())
  })

  it('AppHeader alone has no menu button', async () => {
    const { container } = render(<AppHeader brand={{ name: 'Komune', href: '/app' }} />)
    expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Komune' })).toHaveAttribute('href', '/app')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })
})

describe('SideNav and Table rows with a javascript: href', () => {
  it('never put the raw URL where React Aria opens it', () => {
    const { container } = render(
      <>
        <SideNav items={[{ id: 'x', label: 'X', href: 'javascript:alert(1)' }]} />
        <Table aria-label="t">
          <TableHeader>
            <Column isRowHeader>A</Column>
          </TableHeader>
          <TableBody>
            <Row id="r" href="javascript:alert(1)">
              <Cell>a</Cell>
            </Row>
          </TableBody>
        </Table>
      </>,
    )
    const urls = [...container.querySelectorAll('[href], [data-href]')].map(
      (e) => e.getAttribute('href') ?? e.getAttribute('data-href'),
    )
    expect(urls.length).toBeGreaterThanOrEqual(3)
    for (const url of urls) expect(url).not.toMatch(/alert/)
  })
})

describe('Tags, palette items and ComboBox rows with a javascript: href', () => {
  it('never put the raw URL where it could run', async () => {
    const user = userEvent.setup()
    render(
      <>
        <TagGroup label="Tags">
          <Tag id="t" href="javascript:alert(1)">
            T
          </Tag>
        </TagGroup>
        <ComboBox label="Town">
          <ComboBoxItem id="c" href="javascript:alert(1)">
            C
          </ComboBoxItem>
        </ComboBox>
        <CommandPalette
          sections={[{ id: 's', items: [{ id: 'p', label: 'P', href: 'javascript:alert(1)' }] }]}
          defaultOpen
        />
      </>,
    )
    await screen.findByRole('dialog')
    const urls = () =>
      [...document.querySelectorAll('[href], [data-href]')].map(
        (e) => e.getAttribute('href') ?? e.getAttribute('data-href'),
      )
    expect(urls().length).toBeGreaterThanOrEqual(2)
    for (const url of urls()) expect(url).not.toMatch(/alert/)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await user.click(screen.getByRole('button', { name: /Town|Show suggestions/ }))
    const option = await screen.findByRole('option', { name: 'C' })
    const link = option.closest('[href], [data-href]') ?? option.querySelector('[href], [data-href]')
    expect(link).not.toBeNull()
    for (const url of urls()) expect(url).not.toMatch(/alert/)
  })
})
