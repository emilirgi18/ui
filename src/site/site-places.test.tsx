import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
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
