import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { initials as fromAvatar } from '../data/Avatar.js'
import { initials } from '../lib/initials.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { FAQ } from './FAQ.js'
import { FeatureGrid } from './FeatureGrid.js'
import { FeatureRows } from './FeatureRows.js'
import { LogoRow } from './LogoRow.js'
import { MediaCard } from './MediaCard.js'
import { PageTop } from './PageTop.js'
import { PeopleRow } from './PeopleRow.js'
import { Pricing } from './Pricing.js'
import { Steps } from './Steps.js'

/* Wave 14 (ADR-026): what a server page can pass, and the parts that no longer need a picture. */

const photo = { src: '/ines.jpg', alt: 'Ines Varga', width: 800, height: 1000 }

describe('initials', () => {
  it('lives in lib, and Avatar still gives the same function', () => {
    expect(initials('Ines Varga')).toBe('IV')
    expect(initials('  mira  okafor  lind ')).toBe('ML')
    expect(initials('Jonah')).toBe('J')
    expect(initials('')).toBe('')
    expect(fromAvatar).toBe(initials)
  })
})

describe('PeopleRow without photos', () => {
  it('no photos: initials in a circle beside each name, hidden from screen readers', async () => {
    const { container } = render(
      <PeopleRow
        people={[
          { id: 'i', name: 'Ines Varga', role: 'Founder', bio: 'Ran a ceramics studio.' },
          { id: 't', name: <em>Tomas Lind</em>, initials: 'TL', role: 'Engineering', href: '/team/tomas' },
          { id: 'j', name: <span>Jonah</span>, role: 'Design' },
        ]}
      />,
    )
    const row = container.querySelector('[data-slot=people-row]')!
    expect(row).toHaveAttribute('data-compact')
    const letters = [...row.querySelectorAll('[data-slot=person-initials]')]
    expect(letters.map((l) => l.textContent)).toEqual(['IV', 'TL', ''])
    for (const l of letters) {
      expect(l).toHaveAttribute('aria-hidden', 'true')
      expect(l.className).toContain('rounded-full')
    }
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Ines Varga',
      'Tomas Lind',
      'Jonah',
    ])
    // the link holds the circle, name and role; the bio sits outside it
    const link = screen.getByRole('link', { name: /Tomas Lind/ })
    expect(link).toHaveAttribute('href', '/team/tomas')
    expect(within(link).getByText('Engineering')).toBeInTheDocument()
    expect(container.querySelector('a [data-slot=person-bio]')).toBeNull()
    expect(row.querySelector('img')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('some photos: the others get a 4:5 initials tile in the photo’s place', () => {
    const { container } = render(
      <PeopleRow
        people={[
          { id: 'i', name: 'Ines Varga', photo },
          { id: 'm', name: 'Mira Okafor', role: 'Support' },
        ]}
      />,
    )
    expect(container.querySelector('[data-slot=people-row]')).not.toHaveAttribute('data-compact')
    const tile = container.querySelector('[data-slot=person-initials]')!
    expect(tile.textContent).toBe('MO')
    expect(tile.className).toContain('aspect-[4/5]')
    expect(container.querySelectorAll('img')).toHaveLength(1)
  })

  it('photos for all: unchanged', () => {
    const { container } = render(<PeopleRow people={[{ id: 'i', name: 'Ines Varga', photo }]} />)
    expect(container.querySelector('[data-slot=person-initials]')).toBeNull()
    expect(container.querySelector('img')).toHaveAttribute('alt', 'Ines Varga')
  })
})

describe('LogoRow names as text', () => {
  it('a logo-less company is its name in the cell; a logo still shows as before', async () => {
    const { container } = render(
      <LogoRow
        label="Studios that run on Fernlow"
        logos={[
          { name: 'Clayhouse Lindmere', href: '/customers/clayhouse' },
          { name: 'Kiln Eleven', logo: '/kiln.svg' },
        ]}
      />,
    )
    const name = container.querySelector('[data-slot=logo-name]')!
    expect(name.textContent).toBe('Clayhouse Lindmere')
    expect(screen.getByRole('link', { name: 'Clayhouse Lindmere' })).toHaveAttribute(
      'href',
      '/customers/clayhouse',
    )
    expect(screen.getByRole('img', { name: 'Kiln Eleven' })).toHaveAttribute('src', '/kiln.svg')
    await expectNoAxeViolations(container)
  })
})

describe('titleLevel 2, for cards straight under the page’s h1', () => {
  it('every card part gives its titles as h2', () => {
    const item = { id: 'a', title: 'Invoices', line: 'Sent when a class is booked.' }
    render(
      <>
        <FeatureGrid titleLevel={2} items={[item]} />
        <FeatureRows titleLevel={2} items={[{ ...item, visual: <span /> }]} />
        <Steps titleLevel={2} items={[item]} />
        <FAQ titleLevel={2} items={[{ id: 'q', question: 'Is there a trial?', answer: 'A month.' }]} />
        <Pricing
          titleLevel={2}
          plans={[
            {
              id: 'solo',
              name: 'Solo',
              price: '€9',
              features: ['One room'],
              action: { label: 'Start', href: '/s' },
            },
          ]}
        />
        <MediaCard titleLevel={2} title="Clayhouse" photo={photo} href="/c" />
        <PeopleRow titleLevel={2} people={[{ id: 'i', name: 'Ines Varga' }]} />
      </>,
    )
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Invoices',
      'Invoices',
      'Invoices',
      'Is there a trial?',
      'Solo',
      'Clayhouse',
      'Ines Varga',
    ])
  })
})

describe('PageTop', () => {
  it('clears the header, draws the trail with the last crumb unlinked, then the children', async () => {
    const { container } = render(
      <PageTop
        trail={[
          { label: 'Home', href: '/' },
          { label: 'Pricing', href: '/pricing' },
          { label: 'Pricing calculator', href: '/pricing/calculator' },
        ]}
      >
        <h1>What Fernlow costs your studio</h1>
      </PageTop>,
    )
    const top = container.querySelector('[data-slot=page-top]')!
    expect(top.className).toContain('pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))]')
    expect(top.className).toContain('wrap')
    const nav = screen.getByRole('navigation', { name: 'Breadcrumbs' })
    // the current page is React Aria's link with no address
    expect([...nav.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))).toEqual(['/', '/pricing'])
    expect(within(nav).getByText('Pricing calculator').closest('[aria-current=page]')).not.toBeNull()
    // the trail comes before the heading
    expect(nav.compareDocumentPosition(screen.getByRole('heading', { level: 1 }))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    await expectNoAxeViolations(container)
  })

  it('without a trail: only the top room and the children', () => {
    const { container } = render(
      <PageTop trailLabel="Where you are">
        <h1>Sitemap</h1>
      </PageTop>,
    )
    expect(container.querySelector('nav')).toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sitemap')
  })
})
