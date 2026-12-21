import { render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Locations, type LocationPlace } from './Locations.js'
import type { Week } from './opening-hours.js'
import { PriceList, type PriceListSection } from './PriceList.js'

const marks = [
  { id: 'vg', short: 'VG', label: 'Vegan' },
  { id: 'gf', short: 'GF', label: 'Gluten-free' },
  { id: 'n', short: 'N', label: 'Contains nuts' },
]
const sections: PriceListSection[] = [
  {
    id: 'breakfast',
    title: 'Breakfast',
    note: 'Served until 11:30',
    items: [
      {
        name: 'Porridge with lingonberries',
        price: '€6.50',
        description: 'Oats, oat milk, berries from Võru.',
        marks: ['vg', 'gf'],
      },
      { name: 'Rye toast', price: '€5.00', marks: ['missing'] },
    ],
  },
  { id: 'cuts', title: 'Haircuts', items: [{ name: 'Short cut', price: 'from €40', note: '45 min' }] },
]

describe('PriceList', () => {
  it('pairs each name with its price; marks are read by their full name', async () => {
    const { container } = render(<PriceList sections={sections} marks={marks} />)
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Breakfast',
      'Haircuts',
    ])
    expect(screen.getByText('Served until 11:30')).toBeInTheDocument()
    const first = container.querySelector('dl')!
    const dt = first.querySelector('dt')!
    expect(dt.textContent).toBe('Porridge with lingonberriesVGVeganGFGluten-free')
    expect(within(dt).getByText('VG')).toHaveAttribute('aria-hidden', 'true')
    expect(within(dt).getByText('Vegan')).toHaveClass('sr-only')
    expect(first.querySelectorAll('dd')[0]).toHaveTextContent('€6.50')
    expect(screen.getByText('Oats, oat milk, berries from Võru.').tagName).toBe('DD')
    expect(screen.getByText('45 min').tagName).toBe('DD')
    expect(screen.getByText('from €40')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('spells out only the marks it uses in a visible key, and skips unknown ones', () => {
    const { container } = render(<PriceList sections={sections} marks={marks} titleLevel={2} />)
    const key = container.querySelector('[data-slot="price-list-key"]')!
    expect(key).toHaveTextContent('Key')
    expect([...key.querySelectorAll('dt')].map((dt) => dt.textContent)).toEqual(['VG', 'GF'])
    expect([...key.querySelectorAll('dd')].map((dd) => dd.textContent)).toEqual(['Vegan', 'Gluten-free'])
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2)
    expect(container.textContent).not.toContain('missing')
  })

  it('shows no key without marks, and two columns of sections from 1024px', () => {
    const { container } = render(<PriceList sections={sections} labels={{ key: 'Selgitus' }} />)
    expect(container.querySelector('[data-slot="price-list-key"]')).toBeNull()
    expect(container.querySelector('.lg\\:grid-cols-2')).not.toBeNull()
  })
})

const day: Week = { mon: [['08:00', '18:00']], tue: [['08:00', '18:00']] }
const evenings: Week = { mon: 'closed', tue: [['16:00', '23:00']] }
const places: LocationPlace[] = [
  {
    id: 'parnu',
    name: 'Kohvik Talu Pärnu',
    street: 'Rüütli',
    district: 'Old Town, Pärnu',
    href: '/parnu',
    mapUrl: 'https://maps.example/parnu',
    week: day,
    timeZone: 'Europe/Tallinn',
    photo: { src: '/p.jpg', alt: '', width: 1600, height: 1200 },
  },
  {
    id: 'cellar',
    name: 'The Cellar Bar',
    street: 'Vana-Posti',
    district: 'Old Town, Tallinn',
    mapUrl: 'https://maps.example/cellar',
    week: evenings,
    timeZone: 'Europe/Tallinn',
  },
  { id: 'van', name: 'The coffee van', street: 'Market square', district: 'Viljandi' },
]

describe('Locations', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('says open or closed and today’s hours in each place’s zone', async () => {
    // Monday 21 December 2026, 12:00 in Tallinn
    vi.useFakeTimers({
      now: new Date('2026-12-21T10:00:00Z'),
      toFake: ['Date', 'setTimeout', 'clearTimeout'],
    })
    const { container } = render(<Locations places={places} />)
    const [parnu, cellar, van] = screen.getAllByRole('listitem')
    expect(within(parnu!).getByRole('heading', { level: 3 })).toHaveTextContent('Kohvik Talu Pärnu')
    expect(within(parnu!).getByRole('link', { name: 'Kohvik Talu Pärnu' })).toHaveAttribute('href', '/parnu')
    expect(parnu!.querySelector('[data-slot="location-status"]')).toHaveTextContent(
      'Open now · closes at 18:00',
    )
    expect(parnu!.querySelector('[data-slot="location-today"]')).toHaveTextContent('Today 08:00–18:00')
    expect(cellar!.querySelector('[data-slot="location-status"]')).toHaveTextContent(
      'Closed · opens tomorrow at 16:00',
    )
    expect(cellar!.querySelector('[data-slot="location-today"]')).toHaveTextContent('Today Closed')
    expect(van!.querySelector('[data-slot="location-status"]')).toBeNull()
    expect(within(van!).queryByRole('link')).toBeNull()
    expect(within(parnu!).getByText(/Rüütli/)).toHaveTextContent('RüütliOld Town, Pärnu')
    vi.useRealTimers()
    await expectNoAxeViolations(container)
  })

  it('names each directions link by its place, reading the visible words first', () => {
    render(<Locations places={places} />)
    expect(screen.getByRole('link', { name: 'Get directions to Kohvik Talu Pärnu' })).toHaveAttribute(
      'href',
      'https://maps.example/parnu',
    )
    expect(screen.getByRole('link', { name: 'Get directions to The Cellar Bar' })).toBeInTheDocument()
  })

  it('never claims “Open now” in the server’s HTML, and shows no status when asked not to', () => {
    const html = renderToString(<Locations places={places} />)
    expect(html).not.toContain('Open now')
    expect(html).not.toContain('Today')
    expect(html).toContain('data-slot="location-status"')
    const { container } = render(<Locations places={places} showStatus={false} />)
    expect(container.querySelector('[data-slot="location-status"]')).toBeNull()
  })

  it('shows no status for a zone the browser does not know', () => {
    const { container } = render(<Locations places={[{ ...places[0]!, timeZone: 'Mars/Olympus' }]} />)
    expect(container.querySelector('[data-slot="location-status"]')).toBeEmptyDOMElement()
  })
})
