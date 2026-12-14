import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { ActionBand } from './ActionBand.js'
import { Closing, type ClosingProps } from './Closing.js'
import { SiteFooter } from './SiteFooter.js'

const base = {
  brand: { name: 'Oakline' },
  title: 'Order a board',
  action: { label: 'Order a board', href: '/order' },
  columns: [{ title: 'Shop', links: [{ label: 'Boards', href: '/boards' }] }],
  copyright: '© 2026 Oakline',
} satisfies ClosingProps
const photo = { src: '/bench.jpg', width: 1600, height: 900, alt: 'The bench by the window' }

describe('Closing', () => {
  it('ground="brand": the whole screen in the brand scope, instead of the dark roles', async () => {
    const { container } = render(<Closing {...base} ground="brand" footerVariant="dark" />)
    const closing = screen.getByRole('contentinfo', { name: 'Order a board' })
    expect(closing).toHaveAttribute('data-ground', 'brand')
    expect(closing).toHaveClass('ground-brand')
    expect(closing).not.toHaveClass('dark')
    await expectNoAxeViolations(container)
  })

  it('photo: the words in a box after the photograph, loaded lazily', async () => {
    const { container } = render(<Closing {...base} photo={photo} />)
    const closing = container.querySelector('[data-slot="closing"]')
    expect(closing).toHaveAttribute('data-photo')
    expect(closing).toHaveClass('overflow-x-clip')
    const img = screen.getByRole('img', { name: 'The bench by the window' })
    expect(img).toHaveAttribute('loading', 'lazy')
    const box = container.querySelector('[data-slot="closing-box"]') as HTMLElement
    expect(within(box).getByRole('heading', { level: 2, name: 'Order a board' })).toBeInTheDocument()
    expect(img.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await expectNoAxeViolations(container)
  })

  it('a JavaScript caller passing a photo with the brand ground gets the brand ground alone', () => {
    const props = { ...base, ground: 'brand', photo } as unknown as ClosingProps
    const { container } = render(<Closing {...props} />)
    expect(container.querySelector('[data-slot="closing"]')).not.toHaveAttribute('data-photo')
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('aside: beside the words; with a photo, inside their box', () => {
    const form = <form aria-label="Sign up" />
    const { container, rerender } = render(<Closing {...base} aside={form} />)
    const aside = () => container.querySelector('[data-slot="closing-aside"]') as HTMLElement
    expect(within(aside()).getByRole('form', { name: 'Sign up' })).toBeInTheDocument()
    expect(aside().parentElement).toHaveClass('lg:col-start-8')
    rerender(<Closing {...base} aside={form} photo={photo} />)
    expect(container.querySelector('[data-slot="closing-box"]')).toContainElement(aside())
  })

  it('footerVariant="minimal": one row with its links, the close centred above it', async () => {
    const { container } = render(
      <Closing
        {...base}
        footerVariant="minimal"
        links={[
          { label: 'Boards', href: '/boards' },
          { label: 'Visit', href: '/visit' },
        ]}
        legal="Privacy · Terms"
      />,
    )
    const nav = screen.getByRole('navigation', { name: 'Footer' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href')),
    ).toEqual(['/boards', '/visit'])
    expect(screen.queryByRole('heading', { name: 'Shop' })).toBeNull()
    expect(container.querySelector('[data-slot="closing-close"]')).toHaveClass('justify-center')
    expect(screen.getByText('© 2026 Oakline')).toBeInTheDocument()
    expect(screen.getByText('Privacy · Terms')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })
})

describe('SiteFooter minimal', () => {
  it('stands alone as a footer with the brand, its links and the legal line', async () => {
    const { container } = render(
      <SiteFooter
        variant="minimal"
        brand={{ name: 'Oakline', href: '/' }}
        links={[{ label: 'Instagram', href: 'https://instagram.example/oakline', external: true }]}
        copyright="© 2026 Oakline"
      />,
    )
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveAttribute('data-variant', 'minimal')
    expect(within(footer).getByRole('link', { name: 'Oakline' })).toHaveAttribute('href', '/')
    expect(within(footer).getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    )
    await expectNoAxeViolations(container)
  })
})

describe('ActionBand', () => {
  it('a titled panel with its actions; on the brand ground when asked', async () => {
    const { container, rerender } = render(
      <section aria-labelledby="book">
        <ActionBand
          id="book"
          title="Book a Saturday class"
          line="Six people."
          actions={<a href="/book">Book a seat</a>}
        />
      </section>,
    )
    expect(screen.getByRole('region', { name: 'Book a Saturday class' })).toBeInTheDocument()
    const band = container.querySelector('[data-slot="action-band"]')
    expect(band).toHaveAttribute('data-ground', 'surface')
    expect(band).not.toHaveClass('ground-brand')
    await expectNoAxeViolations(container)
    rerender(
      <section aria-labelledby="trade">
        <h2 id="trade">For restaurants</h2>
        <ActionBand
          level={3}
          ground="brand"
          title="Ask for a trade price"
          actions={<a href="/trade">Ask</a>}
        />
      </section>,
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Ask for a trade price' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="action-band"]')).toHaveClass('ground-brand')
    await expectNoAxeViolations(container)
  })
})
