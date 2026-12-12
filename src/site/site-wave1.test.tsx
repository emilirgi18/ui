import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Closing } from './Closing.js'
import { SiteFooter } from './SiteFooter.js'
import { SiteHeader, type NavItem } from './SiteHeader.js'

const items: NavItem[] = [
  {
    label: 'Products',
    href: '/products',
    menu: {
      columns: [
        { title: 'Boards', links: [{ label: 'Oak boards', href: '/products/oak' }] },
        { title: 'Tools', links: [{ label: 'Planes', href: '/products/planes' }] },
      ],
      feature: <p>New this month</p>,
    },
  },
  { label: 'About', href: '/about' },
]

describe('SiteHeader menus', () => {
  it('a word with a menu keeps its link and opens a panel from its toggle', async () => {
    const user = userEvent.setup()
    const { container } = render(<SiteHeader brand={{ name: 'Acme' }} items={items} variant="split" />)
    expect(container.querySelector('[data-slot="site-header"]')).toHaveAttribute('data-variant', 'split')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/products')
    const toggle = within(nav).getByRole('button', { name: 'More in Products' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(within(nav).getByRole('link', { name: 'Oak boards' })).toBeVisible()
    expect(screen.getByText('New this month')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('Escape closes the panel first, then the sheet', async () => {
    const user = userEvent.setup()
    render(<SiteHeader brand={{ name: 'Acme' }} items={items} />)
    const sheetButton = screen.getByRole('button', { name: 'Menu' })
    await user.click(sheetButton)
    const toggle = screen.getByRole('button', { name: 'More in Products' })
    await user.click(toggle)
    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(sheetButton).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(sheetButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('a link in a panel closes the panel and the sheet', async () => {
    const user = userEvent.setup()
    render(<SiteHeader brand={{ name: 'Acme' }} items={items} />)
    const sheetButton = screen.getByRole('button', { name: 'Menu' })
    await user.click(sheetButton)
    const toggle = screen.getByRole('button', { name: 'More in Products' })
    await user.click(toggle)
    await user.click(screen.getByRole('link', { name: 'Planes' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(sheetButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('marks a current word that has a menu', () => {
    render(<SiteHeader brand={{ name: 'Acme' }} items={[{ ...items[0]!, current: true }]} />)
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('aria-current', 'page')
  })
})

const directory = {
  brand: { name: 'Acme' },
  columns: [{ title: 'Studio', links: [{ label: 'Work', href: '/work' }] }],
  copyright: '© 2026 Acme',
}

describe('SiteFooter', () => {
  it('is a contentinfo with the columns and the legal row', async () => {
    const { container } = render(<SiteFooter {...directory} legal="Privacy" />)
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveAttribute('data-variant', 'columns')
    expect(within(footer).getByRole('heading', { level: 2, name: 'Studio' })).toBeInTheDocument()
    expect(within(footer).getByText('© 2026 Acme')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('dark carries the dark roles; visit sets the address large with the way there', async () => {
    const { rerender, container } = render(<SiteFooter {...directory} variant="dark" />)
    expect(screen.getByRole('contentinfo')).toHaveClass('dark')
    rerender(
      <SiteFooter
        {...directory}
        variant="visit"
        visit={{
          address: 'Rua das Flores, Chiado',
          directions: { label: 'Get directions', href: 'https://maps.example/acme' },
          hours: <p>Tue–Sun, 9–18</p>,
        }}
      />,
    )
    expect(screen.getByText('Rua das Flores, Chiado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Get directions/ })).toHaveAttribute('target', '_blank')
    expect(screen.getByText('Tue–Sun, 9–18')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })
})

describe('Closing on SiteFooter', () => {
  it('keeps one footer landmark and takes the footer variant', async () => {
    const { container } = render(<Closing title="Visit the workshop" footerVariant="dark" {...directory} />)
    expect(screen.getAllByRole('contentinfo')).toHaveLength(1)
    const closing = screen.getByRole('contentinfo')
    expect(closing).toHaveClass('closing', 'dark')
    expect(closing).toHaveAttribute('data-variant', 'dark')
    expect(within(closing).getByRole('link', { name: 'Work' })).toHaveAttribute('data-slot', 'footer-link')
    await expectNoAxeViolations(container)
  })
})
