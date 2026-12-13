import { act, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AnchoredTooltip } from '../overlays/Tooltip.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { AppHeader } from './AppHeader.js'
import { AppShell, type AppShellProps } from './AppShell.js'
import { SideNav, type SideNavSection } from './SideNav.js'

/** jsdom has no matchMedia: answer min-width and max-width queries for one screen width. */
function screenWidth(width: number) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => {
      const min = /min-width:\s*([\d.]+)px/.exec(query)
      const max = /max-width:\s*([\d.]+)px/.exec(query)
      const matches = (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]))
      return {
        matches,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }
    },
  })
}
afterEach(() => {
  Reflect.deleteProperty(window, 'matchMedia')
})

const glyph = <svg viewBox="0 0 16 16" />
const sections: SideNavSection[] = [
  {
    id: 'work',
    items: [
      { id: 'home', label: 'Home', href: '/', icon: glyph },
      { id: 'orders', label: 'Orders', href: '/orders', icon: glyph, badge: '3' },
      {
        id: 'reports',
        label: 'Reports',
        icon: glyph,
        children: [
          { id: 'monthly', label: 'Monthly', href: '/reports/monthly' },
          { id: 'yearly', label: 'Yearly', href: '/reports/yearly' },
        ],
      },
    ],
  },
  { id: 'admin', title: 'Admin', items: [{ id: 'team', label: 'Team', href: '/team' }] },
]

function Shell(props: Partial<AppShellProps> & { currentHref?: string }) {
  const { currentHref = '/orders', ...rest } = props
  return (
    <AppShell
      header={<AppHeader brand={{ name: 'Komune' }} />}
      nav={
        <SideNav
          sections={sections}
          currentHref={currentHref}
          header={<span>Workspace: Komune</span>}
          headerCompact={<span>K</span>}
          footer={<span>Signed in</span>}
        />
      }
      {...rest}
    >
      <p>Page</p>
    </AppShell>
  )
}

const sidebarOf = (container: HTMLElement) => container.querySelector('[data-slot="app-sidebar"]')!

describe('AppShell collapsible', () => {
  it('changes nothing without collapsible', () => {
    screenWidth(1280)
    const { container } = render(<Shell />)
    expect(screen.queryByRole('button', { name: 'Collapse menu' })).toBeNull()
    expect(sidebarOf(container)).not.toHaveAttribute('data-collapsible')
    expect(container.querySelector('[data-slot="app-shell"]')).toHaveClass(
      'lg:grid-cols-[256px_minmax(0,1fr)]',
    )
  })

  it('folds and unfolds with its button, which names the state and the menu it controls', async () => {
    screenWidth(1280)
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()
    const { container } = render(<Shell collapsible onCollapsedChange={onCollapsedChange} />)
    const sidebar = sidebarOf(container)
    const button = screen.getByRole('button', { name: 'Collapse menu' })
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAttribute('aria-controls', sidebar.id)
    expect(sidebar).toHaveAttribute('data-collapsible')

    await user.click(button)
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true)
    expect(sidebar).toHaveAttribute('data-collapsed')
    expect(container.querySelector('[data-slot="app-shell"]')).toHaveAttribute('data-collapsed')
    const expand = screen.getByRole('button', { name: 'Expand menu' })
    expect(expand).toHaveAttribute('aria-expanded', 'false')

    await user.click(expand)
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false)
    expect(sidebar).not.toHaveAttribute('data-collapsed')
  })

  it('follows a controlled collapsed', async () => {
    screenWidth(1280)
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()
    const { container, rerender } = render(
      <Shell collapsible collapsed onCollapsedChange={onCollapsedChange} />,
    )
    await user.click(screen.getByRole('button', { name: 'Expand menu' }))
    expect(onCollapsedChange).toHaveBeenCalledWith(false)
    // the owner hasn't changed it yet
    expect(sidebarOf(container)).toHaveAttribute('data-collapsed')
    rerender(<Shell collapsible collapsed={false} onCollapsedChange={onCollapsedChange} />)
    expect(sidebarOf(container)).not.toHaveAttribute('data-collapsed')
  })

  it('takes the inset look', () => {
    screenWidth(1280)
    const { container } = render(<Shell collapsible navVariant="inset" />)
    const sidebar = sidebarOf(container)
    expect(sidebar).toHaveAttribute('data-variant', 'inset')
    expect(sidebar).toHaveClass('rounded-panel', 'bg-surface')
    expect(sidebar).not.toHaveClass('border-r')
  })
})

describe('SideNav in the strip', () => {
  it('names a row in a tooltip on keyboard focus, and Escape closes it', async () => {
    screenWidth(1280)
    const user = userEvent.setup()
    const { container } = render(<Shell collapsible defaultCollapsed />)
    const nav = within(sidebarOf(container) as HTMLElement)
    const orders = nav.getByRole('link', { name: /Orders/ })
    act(() => orders.focus())
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Orders')
    // the name is already in the row: the tooltip doesn't describe it again
    expect(orders).not.toHaveAttribute('aria-describedby')
    expect(orders).toHaveAccessibleName('Orders 3')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('names a row on hover after a short wait', async () => {
    screenWidth(1280)
    const user = userEvent.setup()
    const { container } = render(<Shell collapsible defaultCollapsed />)
    const nav = within(sidebarOf(container) as HTMLElement)
    await user.hover(nav.getByRole('link', { name: /Home/ }))
    await waitFor(() => expect(screen.getByRole('tooltip')).toHaveTextContent('Home'))
    await user.unhover(container.querySelector('[data-slot="side-nav"]')!)
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
  })

  it('shows no tooltips while the menu is full', () => {
    screenWidth(1280)
    const { container } = render(<Shell collapsible />)
    act(() =>
      within(sidebarOf(container) as HTMLElement)
        .getByRole('link', { name: /Orders/ })
        .focus(),
    )
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('marks a parent when its child is the current page, and hides nested items', () => {
    screenWidth(1280)
    const { container } = render(<Shell collapsible defaultCollapsed currentHref="/reports/monthly" />)
    const sidebar = sidebarOf(container)
    expect(within(sidebar as HTMLElement).queryByRole('link', { name: 'Monthly' })).toBeNull()
    const reports = sidebar.querySelector('[data-key="reports"] .nav-strip\\:bg-surface-2')
    expect(reports).not.toBeNull()
    expect(sidebar.querySelector('[data-key="orders"] .nav-strip\\:bg-surface-2')).toBeNull()
  })

  it('unfolds the menu with the group open when a group is pressed (1024px and up)', async () => {
    screenWidth(1280)
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()
    const { container } = render(<Shell collapsible defaultCollapsed onCollapsedChange={onCollapsedChange} />)
    const sidebar = within(sidebarOf(container) as HTMLElement)
    await user.click(sidebar.getByText('Reports'))
    expect(onCollapsedChange).toHaveBeenCalledWith(false)
    expect(await sidebar.findByRole('link', { name: 'Monthly' })).toBeInTheDocument()
  })

  it('opens the full menu in the drawer when a group is pressed on a tablet', async () => {
    screenWidth(900)
    const user = userEvent.setup()
    const { container } = render(<Shell collapsible />)
    const sidebar = within(sidebarOf(container) as HTMLElement)
    // from 768 to 1023px the strip shows without folding, and there is no fold button
    await user.click(sidebar.getByText('Reports'))
    const drawer = await screen.findByRole('dialog', { name: 'Menu' })
    // the drawer's copy is full: its rows name themselves, with no tooltips
    act(() =>
      within(drawer)
        .getByRole('link', { name: /Orders/ })
        .focus(),
    )
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(drawer.closest('[data-slot="app-sidebar"]')).toBeNull()
  })

  it('shows the header and footer, and their compact forms for the strip', () => {
    screenWidth(1280)
    const { container } = render(<Shell collapsible />)
    const sidebar = sidebarOf(container)
    const header = sidebar.querySelector('[data-slot="side-nav-header"]')!
    expect(header).toHaveTextContent('Workspace: Komune')
    expect(within(header as HTMLElement).getByText('K').parentElement).toHaveClass('hidden', 'nav-strip:flex')
    // no compact footer: the footer hides in the strip
    expect(sidebar.querySelector('[data-slot="side-nav-footer"]')).toHaveClass('nav-strip:hidden')
    // the menu fills the column only to put the footer at its foot
    expect(sidebar.querySelector('[data-slot="side-nav"]')).toHaveClass('min-h-full')
    const { container: plain } = render(<SideNav items={[{ id: 'a', label: 'A', href: '/a' }]} />)
    expect(plain.querySelector('[data-slot="side-nav"]')).not.toHaveClass('min-h-full')
  })
})

describe('AnchoredTooltip', () => {
  it('opens beside an element its owner names, outside a TooltipTrigger', () => {
    function Probe() {
      const ref = useRef<HTMLButtonElement>(null)
      return (
        <>
          <button ref={ref} type="button">
            Orders
          </button>
          <AnchoredTooltip triggerRef={ref} isOpen placement="end">
            Orders
          </AnchoredTooltip>
        </>
      )
    }
    render(<Probe />)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Orders')
  })
})
