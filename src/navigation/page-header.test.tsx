import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from '../foundations/Button.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { Breadcrumb, Breadcrumbs } from './Breadcrumbs.js'
import { PageHeader } from './PageHeader.js'

const tabs = [
  { id: 'all', label: 'All', href: '/orders' },
  { id: 'open', label: 'Open', href: '/orders/open', count: 4 },
  { id: 'paid', label: 'Paid', href: '/orders/paid' },
]

describe('PageHeader', () => {
  it('gives the page its h1, a line, breadcrumbs and actions', async () => {
    const { container } = render(
      <PageHeader
        title="Orders"
        description="Everything sold this year."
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
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument()
    expect(screen.getByText('Everything sold this year.')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New order' })).toBeInTheDocument()
    // no tabs: no second landmark
    expect(screen.getAllByRole('navigation')).toHaveLength(1)
    await expectNoAxeViolations(container)
  })

  it('draws sub-pages as links in a named landmark, the closest match marked current', async () => {
    const { container } = render(
      <PageHeader title="Orders" headingLevel={2} tabs={tabs} currentHref="/orders/open/1042" />,
    )
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Sections of this page' })
    const links = within(nav).getAllByRole('link')
    expect(links).toHaveLength(3)
    const open = within(nav).getByRole('link', { name: 'Open, 4 items' })
    expect(open).toHaveAttribute('aria-current', 'page')
    expect(open).toHaveAttribute('href', '/orders/open')
    expect(within(nav).getByRole('link', { name: 'All' })).not.toHaveAttribute('aria-current')
    // one, not "1 items"
    render(<PageHeader title="Returns" tabs={[{ id: 'r', label: 'Returns', href: '/r', count: 1 }]} />)
    expect(screen.getByRole('link', { name: 'Returns, 1 item' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('takes its own words for the landmark and the count', () => {
    render(
      <PageHeader
        title="Tilaukset"
        tabs={tabs}
        currentHref="/orders"
        tabsLabel="Sivun osiot"
        countLabel={(n) => `${n} kpl`}
      />,
    )
    const nav = screen.getByRole('navigation', { name: 'Sivun osiot' })
    expect(within(nav).getByText(', 4 kpl')).toHaveClass('sr-only')
    expect(within(nav).getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page')
  })
})
