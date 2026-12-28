import { readFileSync } from 'node:fs'
import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { AnnouncementBar } from './AnnouncementBar.js'
import { CartLink } from './CartLink.js'
import { SiteHeader, type NavItem } from './SiteHeader.js'

const brand = { name: 'Oakline' }
const items: NavItem[] = [
  {
    label: 'Workshop',
    href: '/workshop',
    menu: {
      columns: [{ title: 'Visit', links: [{ label: 'Opening hours', href: '/hours' }] }],
      cards: [
        { title: 'Saturday classes', description: 'Six people, four hours.', href: '/classes' },
        { title: 'Repairs', href: '/repairs' },
      ],
      feature: <p>New this month</p>,
    },
  },
  { label: 'Visit', href: '/visit' },
]

describe('SiteHeader over the photo', () => {
  it('marks itself see-through only when asked', () => {
    const { container, rerender } = render(<SiteHeader brand={brand} items={items} />)
    const header = container.querySelector('[data-slot="site-header"]')
    expect(header).not.toHaveAttribute('data-over')
    rerender(<SiteHeader brand={brand} items={items} over />)
    expect(header).toHaveAttribute('data-over')
  })
})

describe('SiteHeader end', () => {
  it('draws `end` in the bar after the action and before the menu button, never in the menu', async () => {
    const { container } = render(
      <SiteHeader
        brand={brand}
        items={items}
        action={{ label: 'Book a class', href: '/book' }}
        end={<CartLink href="/cart" count={2} />}
      />,
    )
    const cart = screen.getByRole('link', { name: 'Cart, 2 items' })
    expect(screen.getByRole('navigation').contains(cart)).toBe(false)
    const order = [...container.querySelectorAll('a, button')]
    const at = (el: Element) => order.indexOf(el)
    const actions = screen.getAllByRole('link', { name: /Book a class/ })
    const barAction = actions.find((a) => !screen.getByRole('navigation', { hidden: true }).contains(a))!
    expect(at(barAction)).toBeLessThan(at(cart))
    expect(at(cart)).toBeLessThan(at(screen.getByRole('button', { name: 'Menu' })))
    await expectNoAxeViolations(container)
  })

  it('renders as before without it', () => {
    const { container } = render(<SiteHeader brand={brand} items={items} />)
    expect(container.querySelector('[data-slot="cart-link"]')).toBeNull()
  })
})

describe('menu cards', () => {
  it('shows cards named by their title and described by their line; no feature beside them', async () => {
    const user = userEvent.setup()
    const { container } = render(<SiteHeader brand={brand} items={items} />)
    const nav = screen.getByRole('navigation', { name: 'Main' })
    await user.click(within(nav).getByRole('button', { name: 'More in Workshop' }))
    const card = within(nav).getByRole('link', { name: 'Saturday classes' })
    expect(card).toHaveAttribute('href', '/classes')
    expect(card).toHaveAttribute('data-slot', 'nav-menu-card')
    expect(card).toHaveAccessibleDescription('Six people, four hours.')
    expect(within(nav).getByRole('link', { name: 'Repairs' })).not.toHaveAttribute('aria-describedby')
    expect(within(nav).getByRole('link', { name: 'Opening hours' })).toBeVisible()
    expect(screen.queryByText('New this month')).toBeNull()
    await expectNoAxeViolations(container)
  })
})

describe('AnnouncementBar', () => {
  it('one line with its link, on the brand ground; its close button hands the choice to the app', async () => {
    const user = userEvent.setup()
    const hide = vi.fn()
    const { container } = render(
      <AnnouncementBar link={{ label: 'See the dates', href: '/classes' }} onDismiss={hide}>
        Winter classes open on 10 January.
      </AnnouncementBar>,
    )
    const bar = container.querySelector('[data-slot="announcement-bar"]')
    // a landmark of its own, so its text is not left outside every landmark
    expect(screen.getByRole('complementary', { name: 'Announcement' })).toBe(bar)
    // a long line cuts only the text: the link sits outside the cut part
    const link = screen.getByRole('link', { name: 'See the dates' })
    expect(link.closest('.truncate')).toBeNull()
    // and, whole on a phone, it is 44px to a finger
    expect(link).toHaveClass('touch-target')
    expect(bar?.querySelector('.truncate')).toHaveTextContent('Winter classes open on 10 January.')
    // apart on screen by the gap (the space ending the cut text takes no width), and in the words by it
    expect(link.parentElement).toHaveClass('gap-1')
    expect(link.parentElement).toHaveTextContent('Winter classes open on 10 January. See the dates')
    expect(bar).toHaveClass('ground-brand')
    expect(bar).toHaveAttribute('data-ground', 'brand')
    expect(screen.getByRole('link', { name: 'See the dates' })).toHaveAttribute('href', '/classes')
    await user.click(screen.getByRole('button', { name: 'Hide this message' }))
    expect(hide).toHaveBeenCalledTimes(1)
    await expectNoAxeViolations(container)
  })

  it('plain, without a close button; after the header, the skip link is still the first Tab stop', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <SiteHeader brand={brand} items={items} />
        <AnnouncementBar tone="plain" link={{ label: 'See the dates', href: '/classes' }}>
          Winter classes open on 10 January.
        </AnnouncementBar>
        <main id="main" />
      </>,
    )
    expect(container.querySelector('[data-slot="announcement-bar"]')).not.toHaveClass('ground-brand')
    expect(screen.queryByRole('button', { name: 'Hide this message' })).toBeNull()
    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()
  })
})

describe('what the browser scrolls to with the fixed header', () => {
  it('stops clear of the header and an AnnouncementBar, and headings do not add the header again', () => {
    const css = readFileSync('src/styles/site.css', 'utf8')
    const rule = css.match(/:root:has\(\[data-slot='site-header'\]\)\s*\{([^}]*)\}/)
    expect(rule?.[1]).toMatch(
      /scroll-padding-top:\s*calc\(var\(--nav\)\s*\+\s*var\(--announce\)\s*\+\s*1rem\)/,
    )
    // the SiteHeader rule comes after the AnnouncementBar's, so with both on the page it wins
    expect(css.indexOf(":root:has([data-slot='site-header'])")).toBeGreaterThan(
      css.indexOf(":root:has([data-slot='announcement-bar']) {"),
    )
    const { container } = render(<SiteHeader brand={brand} items={items} />)
    expect(container.querySelector('[data-slot="site-header"]')).not.toBeNull()
    for (const file of ['src/site/FAQ.tsx', 'src/site/Changelog.tsx', 'src/styles/site.css']) {
      expect(readFileSync(file, 'utf8')).not.toMatch(/scroll-(mt|margin-top)[^\n]*--nav/)
    }
  })

  it('gives a page that starts with another part a class for the room under the header', () => {
    const css = readFileSync('src/styles/site.css', 'utf8')
    const rule = css.match(/\.below-header\s*\{([^}]*)\}/)
    // the same room PageTop and the heroes keep: the header, an AnnouncementBar, the hero's gap
    expect(rule?.[1]).toMatch(
      /padding-top:\s*calc\(var\(--nav\)\s*\+\s*var\(--announce,\s*0px\)\s*\+\s*var\(--hgap\)\)/,
    )
  })
})
