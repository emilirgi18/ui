import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { RouterProvider } from 'react-aria-components'
import { Avatar } from '../data/Avatar.js'
import { Badge } from '../data/Badge.js'
import { DescriptionList } from '../data/DescriptionList.js'
import { Cell, Column, Row, RowToggle, Table, TableBody, TableHeader } from '../data/Table.js'
import { EmptyState } from '../feedback/EmptyState.js'
import { Button, IconButton } from '../foundations/Button.js'
import { Mark } from '../foundations/Mark.js'
import { Heading } from '../foundations/Typography.js'
import { SearchField } from '../forms/SearchField.js'
import { DropdownMenu, MenuItem, MenuSeparator, MenuTrigger } from '../overlays/DropdownMenu.js'
import { AppHeader } from './AppHeader.js'
import { AppShell } from './AppShell.js'
import { BottomNav } from './BottomNav.js'
import { NavMenu, NavMenuGroup } from './NavMenu.js'
import { SideNav, type SideNavSection } from './SideNav.js'

const meta = { title: 'Navigation/App frame', component: AppShell } satisfies Meta<typeof AppShell>
export default meta
type Story = StoryObj<typeof meta>

const glyph = (d: string) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
    <path d={d} />
  </svg>
)
const sections: SideNavSection[] = [
  {
    id: 'work',
    items: [
      { id: 'home', label: 'Home', href: '#home', icon: glyph('M3 9.5 10 4l7 5.5V16H3z') },
      {
        id: 'orders',
        label: 'Orders',
        textValue: 'Orders',
        href: '#orders',
        icon: glyph('M4 4h12v12H4zM4 8h12'),
        badge: <Badge size="sm">3</Badge>,
      },
      {
        id: 'clients',
        label: 'Clients',
        href: '#clients',
        icon: glyph('M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 17c0-3 2-5 5-5s5 2 5 5'),
      },
    ],
  },
  {
    id: 'billing',
    title: 'Billing',
    items: [
      { id: 'invoices', label: 'Invoices', href: '#invoices' },
      {
        id: 'plans',
        label: 'Plans',
        children: [
          { id: 'team', label: 'Team', href: '#plans-team' },
          { id: 'solo', label: 'Solo', href: '#plans-solo' },
        ],
      },
    ],
  },
]

function UserMenu() {
  return (
    <MenuTrigger>
      <IconButton label="Account">
        {glyph('M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3.5 17c.5-3.2 3-5 6.5-5s6 1.8 6.5 5')}
      </IconButton>
      <DropdownMenu placement="bottom end">
        <MenuItem>Profile</MenuItem>
        <MenuItem>Settings</MenuItem>
        <MenuSeparator />
        <MenuItem>Sign out</MenuItem>
      </DropdownMenu>
    </MenuTrigger>
  )
}

const orders = [
  { id: 'a', number: '1042', client: 'Harbour Bakery', total: '€1,280.00' },
  { id: 'b', number: '1043', client: 'Northlight Studio', total: '€340.00' },
]

/** The phone tab bar; a router that only moves the mark, so the demo stays on its page. */
function PhoneNav() {
  const [current, setCurrent] = useState('/orders')
  return (
    <RouterProvider navigate={setCurrent}>
      <BottomNav
        currentHref={current}
        more="Menu"
        items={[
          { id: 'home', label: 'Home', href: '/', icon: glyph('M3 9.5 10 4l7 5.5V16H3z') },
          { id: 'orders', label: 'Orders', href: '/orders', icon: glyph('M4 4h12v12H4zM4 8h12'), badge: 3 },
          {
            id: 'clients',
            label: 'Clients',
            href: '/clients',
            icon: glyph('M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 17c0-3 2-5 5-5s5 2 5 5'),
          },
        ]}
      />
    </RouterProvider>
  )
}

export const Dashboard: Story = {
  parameters: { layout: 'fullscreen', sideBySide: false },
  args: { header: null, nav: null, children: null },
  render: () => (
    <AppShell
      header={
        <AppHeader
          brand={{ name: 'Komune', mark: <Mark>K</Mark>, href: '#home' }}
          search={<SearchField aria-label="Search orders" placeholder="Search orders" />}
          actions={<UserMenu />}
        />
      }
      nav={<SideNav sections={sections} currentHref="#orders" />}
      bottomNav={<PhoneNav />}
    >
      <div className="flex flex-col gap-8 px-4 py-8 lg:px-8">
        <Heading level={1} size="h2">
          Orders
        </Heading>
        <Table aria-label="Orders" defaultExpandedKeys={['a']}>
          <TableHeader>
            <Column isRowHeader>Order</Column>
            <Column>Client</Column>
            <Column align="end">Total</Column>
          </TableHeader>
          <TableBody items={orders}>
            {(o) => (
              <Row
                id={o.id}
                detail={
                  <DescriptionList
                    className="max-w-md"
                    items={[
                      { term: 'Placed', details: '12 March' },
                      { term: 'Ships to', details: 'Rua das Flores, Chiado' },
                    ]}
                  />
                }
              >
                <Cell>
                  <RowToggle />
                  {o.number}
                </Cell>
                <Cell>{o.client}</Cell>
                <Cell align="end">{o.total}</Cell>
              </Row>
            )}
          </TableBody>
        </Table>
        <div className="rounded-box border border-line bg-surface">
          <EmptyState
            title="No returns this month"
            action={<Button variant="secondary">See last month</Button>}
          >
            When a client sends something back, the return shows here.
          </EmptyState>
        </div>
      </div>
    </AppShell>
  ),
}

function Workspace() {
  return (
    <div className="flex items-center gap-3 px-3">
      <Mark>K</Mark>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium">Komune</span>
        <span className="truncate text-small text-muted">Tallinn workshop</span>
      </span>
    </div>
  )
}
function Account() {
  return (
    <div className="flex items-center gap-3 rounded-control px-3 py-2">
      <Avatar name="Dana Reyes" size="sm" decorative />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-small font-medium">Dana Reyes</span>
        <span className="truncate text-small text-muted">Owner</span>
      </span>
    </div>
  )
}

function CollapsibleFrame({ navVariant }: { navVariant?: 'plain' | 'inset' }) {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <AppShell
      collapsible
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      navVariant={navVariant}
      header={
        <AppHeader
          brand={{ name: 'Komune', mark: <Mark>K</Mark>, href: '#home' }}
          search={<SearchField aria-label="Search orders" placeholder="Search orders" />}
          actions={<UserMenu />}
        />
      }
      nav={
        <SideNav
          sections={sections}
          currentHref="#plans-team"
          header={<Workspace />}
          headerCompact={<Mark>K</Mark>}
          footer={<Account />}
          footerCompact={<Avatar name="Dana Reyes" size="sm" decorative />}
        />
      }
      bottomNav={<PhoneNav />}
    >
      <div className="flex flex-col gap-4 px-4 py-8 lg:px-8">
        <Heading level={1} size="h2">
          Team plan
        </Heading>
        <p className="max-w-prose text-muted">
          The fold button sits at the foot of the menu from 1024px. Between 768 and 1023px the menu is always
          the strip, and the header's menu button opens it in full.
        </p>
      </div>
    </AppShell>
  )
}

export const Collapsible: Story = {
  parameters: { layout: 'fullscreen', sideBySide: false },
  args: { header: null, nav: null, children: null },
  render: () => <CollapsibleFrame />,
}

export const CollapsibleInset: Story = {
  name: 'Collapsible, inset',
  parameters: { layout: 'fullscreen', sideBySide: false },
  args: { header: null, nav: null, children: null },
  render: () => <CollapsibleFrame navVariant="inset" />,
}

export const SideNavStory: Story = {
  name: 'SideNav',
  args: { header: null, nav: null, children: null },
  render: () => (
    <div className="w-64 max-w-full">
      <SideNav sections={sections} currentHref="#plans-team" />
    </div>
  ),
}

export const NavMenus: Story = {
  name: 'NavMenu',
  args: { header: null, nav: null, children: null },
  render: () => (
    <nav aria-label="Main" className="relative flex h-72 items-start gap-8">
      <NavMenuGroup>
        <NavMenu
          id="products"
          label="Products"
          href="#products"
          defaultExpanded
          panelClassName="absolute top-10 left-0 w-80 rounded-box border border-line bg-surface p-4"
        >
          <ul className="flex flex-col">
            {['Oak boards', 'Knives', 'Board oil'].map((name) => (
              <li key={name}>
                <a
                  href={`#${name}`}
                  className="inline-flex min-h-11 items-center text-body text-muted hover:text-ink"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </NavMenu>
        <NavMenu
          id="company"
          label="Company"
          panelClassName="absolute top-10 left-40 w-64 rounded-box border border-line bg-surface p-4"
        >
          <a href="#about" className="inline-flex min-h-11 items-center text-body text-muted hover:text-ink">
            About the workshop
          </a>
        </NavMenu>
      </NavMenuGroup>
    </nav>
  ),
}
