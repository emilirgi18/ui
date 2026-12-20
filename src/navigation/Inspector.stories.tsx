import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Badge } from '../data/Badge.js'
import { Heading } from '../foundations/Typography.js'
import { Mark } from '../foundations/Mark.js'
import { AppHeader } from './AppHeader.js'
import { AppShell } from './AppShell.js'
import { InspectorButton } from './Inspector.js'
import { SideNav, type SideNavSection } from './SideNav.js'

const meta = { title: 'Navigation/Inspector', component: AppShell } satisfies Meta<typeof AppShell>
export default meta
type Story = StoryObj<typeof meta>

const sections: SideNavSection[] = [
  {
    id: 'work',
    items: [
      { id: 'home', label: 'Home', href: '#home' },
      { id: 'orders', label: 'Orders', href: '#orders' },
      { id: 'clients', label: 'Clients', href: '#clients' },
    ],
  },
]
const orders = [
  { id: 'o1023', customer: 'Liis Tamm', town: 'Tartu', total: '€61.00', status: 'Sent' },
  { id: 'o1019', customer: 'Toomas Põld', town: 'Rakvere', total: '€313.00', status: 'Packed' },
  { id: 'o1015', customer: 'Mart Kask', town: 'Viljandi', total: '€165.00', status: 'Paid' },
]

function Orders() {
  const [open, setOpen] = useState(true)
  const [width, setWidth] = useState(360)
  const [current, setCurrent] = useState(orders[0]!)
  return (
    <AppShell
      header={
        <AppHeader
          brand={{ name: 'Komune', mark: <Mark>K</Mark>, href: '#home' }}
          actions={<InspectorButton />}
        />
      }
      nav={<SideNav sections={sections} currentHref="#orders" />}
      inspector={
        <div className="grid gap-4 p-6">
          <Heading level={2} size="h3">
            {current.id}
          </Heading>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
            <dt className="text-muted">Customer</dt>
            <dd>{current.customer}</dd>
            <dt className="text-muted">Town</dt>
            <dd>{current.town}</dd>
            <dt className="text-muted">Total</dt>
            <dd>{current.total}</dd>
            <dt className="text-muted">Status</dt>
            <dd>
              <Badge>{current.status}</Badge>
            </dd>
          </dl>
        </div>
      }
      inspectorLabel="Order details"
      inspectorOpen={open}
      onInspectorOpenChange={setOpen}
      inspectorWidth={width}
      onInspectorWidthChange={setWidth}
    >
      <div className="flex flex-col gap-6 px-4 py-8 lg:px-8">
        <Heading level={1} size="h2">
          Orders
        </Heading>
        <ul className="grid gap-2">
          {orders.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => {
                  setCurrent(o)
                  setOpen(true)
                }}
                className="w-full cursor-pointer rounded-box border border-line px-4 py-3 text-left text-body hover:bg-surface-2"
              >
                {o.id} · {o.customer} · {o.town}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-small text-muted">Inspector width: {width}px</p>
      </div>
    </AppShell>
  )
}

export const WithInspector: Story = {
  name: 'AppShell with an inspector',
  parameters: { layout: 'fullscreen', sideBySide: false },
  args: { header: null, nav: null, children: null },
  render: () => <Orders />,
}
