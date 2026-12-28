import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Breadcrumb, Breadcrumbs } from './Breadcrumbs.js'
import { pageRange } from './page-range.js'
import { Pagination } from './Pagination.js'
import { Tab, TabList, TabPanel, Tabs } from './Tabs.js'

describe('Tabs', () => {
  it('moves between tabs with the arrow keys and shows the panel', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Tabs>
        <TabList aria-label="Project">
          <Tab id="overview">Overview</Tab>
          <Tab id="activity">Activity</Tab>
          <Tab id="settings">Settings</Tab>
        </TabList>
        <TabPanel id="overview">Overview panel</TabPanel>
        <TabPanel id="activity">Activity panel</TabPanel>
        <TabPanel id="settings">Settings panel</TabPanel>
      </Tabs>,
    )
    await user.tab()
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Activity panel')
    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Settings' })).toHaveFocus()
    await expectNoAxeViolations(container)
  })
})

describe('Breadcrumbs', () => {
  it('is a named nav whose last step is the current page', async () => {
    const { container } = render(
      <Breadcrumbs>
        <Breadcrumb href="/">Home</Breadcrumb>
        <Breadcrumb href="/projects">Projects</Breadcrumb>
        <Breadcrumb>Atlas</Breadcrumb>
      </Breadcrumbs>,
    )
    expect(screen.getByRole('navigation', { name: 'Breadcrumbs' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects')
    expect(screen.getByText('Atlas').closest('[aria-current="page"]')).not.toBeNull()
    await expectNoAxeViolations(container)
  })
})

describe('Pagination', () => {
  it('computes the visible range with gaps', () => {
    expect(pageRange(1, 3)).toEqual([1, 2, 3])
    expect(pageRange(5, 10)).toEqual([1, 'gap', 4, 5, 6, 'gap', 10])
    expect(pageRange(3, 10)).toEqual([1, 2, 3, 4, 'gap', 10])
    expect(pageRange(1, 1)).toEqual([1])
  })

  it('as links marks the current page and disables Previous on page 1', async () => {
    const { container } = render(<Pagination page={1} totalPages={8} href={(p) => `?page=${p}`} />)
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute('href', '?page=2')
    expect(screen.getByRole('link', { name: 'Previous page' })).toHaveAttribute('aria-disabled', 'true')
    await expectNoAxeViolations(container)
  })

  it('as buttons calls onPageChange', async () => {
    const onPageChange = vi.fn()
    const user = userEvent.setup()
    render(<Pagination page={4} totalPages={9} onPageChange={onPageChange} />)
    await user.click(screen.getByRole('button', { name: 'Page 5' }))
    await user.click(screen.getByRole('button', { name: 'Previous page' }))
    expect(onPageChange.mock.calls).toEqual([[5], [3]])
  })

  it('takes a URL pattern and a label pattern, which a Server Component can pass', () => {
    render(
      <Pagination
        page={2}
        totalPages={5}
        href="/search?q=tea&page={page}"
        labels={{ page: 'Seite {page}', previous: 'Zurück', next: 'Weiter' }}
      />,
    )
    expect(screen.getByRole('link', { name: 'Seite 2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Seite 5' })).toHaveAttribute('href', '/search?q=tea&page=5')
    expect(screen.getByRole('link', { name: 'Weiter' })).toHaveAttribute('href', '/search?q=tea&page=3')
    expect(screen.getByRole('link', { name: 'Zurück' })).toHaveAttribute('href', '/search?q=tea&page=1')
  })

  it('keeps any page from a URL to a whole page that exists', () => {
    const current = (page: number, totalPages = 4) => {
      const { container, unmount } = render(
        <Pagination page={page} totalPages={totalPages} href="?page={page}" />,
      )
      const link = container.querySelector('[aria-current=page]')
      const hrefs = [...container.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))
      unmount()
      return { current: link?.textContent, hrefs }
    }
    expect(current(Number.NaN).current).toBe('1')
    expect(current(-3).current).toBe('1')
    expect(current(0).current).toBe('1')
    expect(current(2.5).current).toBe('2')
    expect(current(999).current).toBe('4')
    // no page past the last, and no page 0, is ever linked
    expect(current(999).hrefs).not.toContain('?page=5')
    expect(current(-3).hrefs).not.toContain('?page=0')
    expect(current(1, Number.NaN)).toEqual({ current: '1', hrefs: ['?page=1'] })
    expect(current(1, Number.POSITIVE_INFINITY)).toEqual({ current: '1', hrefs: ['?page=1'] })
    expect(current(3, 0).current).toBe('1')
  })
})

describe('Tabs pills', () => {
  it('draws the chosen tab on a pill and keeps the keyboard behaviour', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Tabs variant="pills" aria-label="Orders">
        <TabList aria-label="Order views">
          <Tab id="open">Open</Tab>
          <Tab id="paid">Paid</Tab>
        </TabList>
        <TabPanel id="open">Open orders</TabPanel>
        <TabPanel id="paid">Paid orders</TabPanel>
      </Tabs>,
    )
    expect(container.querySelector('[data-slot="tabs"]')).toHaveAttribute('data-variant', 'pills')
    expect(screen.getByRole('tablist')).not.toHaveClass('border-b')
    const open = screen.getByRole('tab', { name: 'Open' })
    expect(open).toHaveClass('rounded-control', 'data-selected:bg-surface-2')
    expect(open.className).not.toContain('after:')
    await user.click(open)
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Paid' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Paid orders')
    await expectNoAxeViolations(container)
  })

  it('keeps the underline look by default', () => {
    render(
      <Tabs>
        <TabList aria-label="Views">
          <Tab id="a">A</Tab>
        </TabList>
        <TabPanel id="a">a</TabPanel>
      </Tabs>,
    )
    expect(screen.getByRole('tablist')).toHaveClass('border-b')
    expect(screen.getByRole('tab').className).toContain('data-selected:after:bg-action')
  })
})
