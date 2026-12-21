import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Price } from './prices.js'
import { ProductCard, ProductGrid, type ProductGridItem } from './ProductCard.js'
import { Rating, starFills } from './Rating.js'

const photo = { src: '/mug.jpg', alt: '', width: 1200, height: 1500 }
const rating = { value: 4.6, count: 128, source: 'Google' }

describe('Price', () => {
  it('reads a reduced price as “Was …, now …” and draws the new one first', () => {
    const { container } = render(<Price price="€24.00" was="€30.00" />)
    const price = container.querySelector('[data-slot="price"]')!
    expect(price.textContent).toBe('Was €30.00, now €24.00')
    expect(container.querySelector('s')).toHaveTextContent('Was €30.00')
    expect(container.querySelector('[data-slot="price-now"]')).toHaveClass('order-1')
    expect(container.querySelector('[data-slot="price-was"]')).toHaveClass('order-2')
  })

  it('shows any string exactly as given, with no hidden words when nothing is reduced', () => {
    for (const odd of ['from 9,90 €', 'Free', '—']) {
      const { container, unmount } = render(<Price price={odd} />)
      expect(container.querySelector('[data-slot="price"]')!.textContent).toBe(odd)
      expect(container.querySelector('.sr-only')).toBeNull()
      unmount()
    }
  })

  it('takes its hidden words from labels', () => {
    const { container } = render(<Price price="24 €" was="30 €" labels={{ was: 'Oli', now: 'nüüd' }} />)
    expect(container.querySelector('[data-slot="price"]')!.textContent).toBe('Oli 30 €, nüüd 24 €')
  })
})

describe('Rating', () => {
  it('says the score, the count and the source; the stars are hidden', async () => {
    const { container } = render(<Rating {...rating} />)
    expect(screen.getByText('4.6 out of 5 from 128 reviews on Google')).toBeInTheDocument()
    const stars = container.querySelectorAll('svg')
    expect(stars).toHaveLength(5)
    stars.forEach((star) => expect(star).toHaveAttribute('aria-hidden', 'true'))
    expect([...stars].map((star) => star.dataset.fill)).toEqual(['full', 'full', 'full', 'full', 'half'])
    await expectNoAxeViolations(container)
  })

  it('draws stars to the nearest half and keeps the value within 0 to 5', () => {
    expect(starFills(4.74)).toEqual(['full', 'full', 'full', 'full', 'half'])
    expect(starFills(4.76)).toEqual(['full', 'full', 'full', 'full', 'full'])
    expect(starFills(0.2)).toEqual(['empty', 'empty', 'empty', 'empty', 'empty'])
    expect(starFills(7)).toEqual(['full', 'full', 'full', 'full', 'full'])
    expect(starFills(-1)).toEqual(['empty', 'empty', 'empty', 'empty', 'empty'])
    expect(starFills(2.5)).toEqual(['full', 'full', 'half', 'empty', 'empty'])
  })

  it('uses the one form for a single review, and the locale for numbers', () => {
    render(<Rating value={5} count={1} source="Tripadvisor" />)
    expect(screen.getByText('5.0 out of 5 from 1 review on Tripadvisor')).toBeInTheDocument()
    render(
      <Rating
        value={4.25}
        count={12000}
        source="Google"
        locale="et"
        labels={{
          sentence: {
            one: '{value} / 5, {count} arvustus ({source})',
            other: '{value} / 5, {count} arvustust ({source})',
          },
        }}
      />,
    )
    expect(screen.getByText(/^4,3 \/ 5, 12\s000 arvustust \(Google\)$/)).toBeInTheDocument()
  })

  it('links the words to the reviews', () => {
    render(<Rating {...rating} href="/reviews" />)
    expect(screen.getByRole('link', { name: '4.6 out of 5 from 128 reviews on Google' })).toHaveAttribute(
      'href',
      '/reviews',
    )
  })

  it('small: “4.6 (128)” to the eye, the whole sentence to a screen reader', () => {
    const { container } = render(<Rating {...rating} size="sm" />)
    const shown = screen.getByText('4.6 (128)')
    expect(shown).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('4.6 out of 5 from 128 reviews on Google')).toHaveClass('sr-only')
    expect(container.querySelector('[data-slot="rating"]')).toHaveAttribute('data-size', 'sm')
  })
})

const products: ProductGridItem[] = [
  {
    id: 'mug',
    href: '/shop/mug',
    name: 'Stoneware mug',
    photo,
    price: '€24.00',
    was: '€30.00',
    badges: ['Sale'],
    rating,
    swatches: [
      { color: '#8a9a5b', label: 'Sage' },
      { color: '#e8e2d6', label: 'Chalk' },
      { color: '#2f3a4a', label: 'Ink' },
    ],
  },
  { id: 'jug', href: '/shop/jug', name: 'Milk jug', photo, price: '€32.00' },
]

describe('ProductCard', () => {
  it('is one link named by the product; price, rating, colours and badges follow it in reading order', async () => {
    const { container } = render(<ProductCard {...products[0]!} />)
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Stoneware mug' })).toHaveAttribute('href', '/shop/mug')
    expect(screen.getByRole('heading', { level: 3, name: 'Stoneware mug' })).toBeInTheDocument()
    const text = container.querySelector('article')!.textContent!
    const order = ['Stoneware mug', 'Was €30.00, now €24.00', '4.6 out of 5', '3 colours', 'Sale'].map(
      (part) => text.indexOf(part),
    )
    expect(order.every((at) => at >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(container.querySelectorAll('[data-slot="product-swatches"] svg')).toHaveLength(3)
    await expectNoAxeViolations(container)
  })

  it('draws at most four colour dots, says one colour in the singular, and takes the photo’s shape', () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ color: `#00000${i}`, label: `C${i}` }))
    const { container, rerender } = render(<ProductCard {...products[1]!} swatches={many} ratio="square" />)
    expect(container.querySelectorAll('[data-slot="product-swatches"] svg')).toHaveLength(4)
    expect(screen.getByText('6 colours')).toBeInTheDocument()
    expect(container.querySelector('.aspect-square')).not.toBeNull()
    rerender(<ProductCard {...products[1]!} swatches={[many[0]!]} />)
    expect(screen.getByText('1 colour')).toBeInTheDocument()
    expect(container.querySelector('.aspect-\\[4\\/5\\]')).not.toBeNull()
  })
})

describe('ProductGrid', () => {
  it('a list of cards, two across, three from 768px, four from 1280px', async () => {
    const { container } = render(<ProductGrid products={products} titleLevel={2} />)
    const list = screen.getByRole('list')
    expect(list).toHaveClass('grid-cols-2', 'md:grid-cols-3', 'xl:grid-cols-4')
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2)
    expect(container.querySelector('img')).toHaveAttribute(
      'sizes',
      '(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw',
    )
    await expectNoAxeViolations(container)
  })

  it('shows `empty` when there are no products, and nothing without it', () => {
    const { container, rerender } = render(<ProductGrid products={[]} />)
    expect(container).toBeEmptyDOMElement()
    rerender(<ProductGrid products={[]} empty="Nothing in this category yet." />)
    expect(screen.getByText('Nothing in this category yet.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
  })
})
