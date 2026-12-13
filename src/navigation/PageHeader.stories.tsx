import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { RouterProvider } from 'react-aria-components'
import { Button } from '../foundations/Button.js'
import { Breadcrumb, Breadcrumbs } from './Breadcrumbs.js'
import { PageHeader } from './PageHeader.js'

const meta = { title: 'Navigation/PageHeader', component: PageHeader } satisfies Meta<typeof PageHeader>
export default meta
type Story = StoryObj<typeof meta>

const tabs = [
  { id: 'all', label: 'All', href: '/orders' },
  { id: 'open', label: 'Open', href: '/orders/open', count: 4 },
  { id: 'paid', label: 'Paid', href: '/orders/paid' },
  { id: 'returns', label: 'Returns', href: '/orders/returns', count: 1 },
  { id: 'drafts', label: 'Drafts', href: '/orders/drafts' },
]

function OrdersHeader() {
  const [current, setCurrent] = useState('/orders/open')
  return (
    <RouterProvider navigate={setCurrent}>
      <PageHeader
        title="Orders"
        description="Everything sold this year, newest first."
        breadcrumbs={
          <Breadcrumbs>
            <Breadcrumb href="/">Home</Breadcrumb>
            <Breadcrumb>Orders</Breadcrumb>
          </Breadcrumbs>
        }
        actions={
          <>
            <Button variant="secondary">Export</Button>
            <Button>New order</Button>
          </>
        }
        tabs={tabs}
        currentHref={current}
      />
    </RouterProvider>
  )
}

export const Full: Story = { args: { title: 'Orders' }, render: () => <OrdersHeader /> }

export const TitleOnly: Story = {
  name: 'Title and actions',
  args: { title: 'Clients' },
  render: () => (
    <PageHeader
      title="Clients"
      description="People and companies you send orders and invoices to."
      actions={<Button>Add a client</Button>}
    />
  ),
}
