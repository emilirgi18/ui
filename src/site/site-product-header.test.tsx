import { act, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import type { ProductOption, ProductVariant } from './product-options.js'
import { ProductHeader, type ProductHeaderProps, type ProductPhoto } from './ProductHeader.js'

const options: ProductOption[] = [
  {
    name: 'colour',
    label: 'Colour',
    kind: 'swatch',
    values: [
      { id: 'sage', label: 'Sage', color: '#9aa88f' },
      { id: 'clay', label: 'Clay', color: '#b4755a' },
      { id: 'ink', label: 'Ink', color: '#1f2430' },
    ],
  },
  {
    name: 'size',
    label: 'Size',
    values: [
      { id: 's', label: 'S' },
      { id: 'm', label: 'M' },
      { id: 'l', label: 'L' },
    ],
  },
  {
    name: 'fit',
    label: 'Fit',
    values: [
      { id: 'regular', label: 'Regular' },
      { id: 'loose', label: 'Loose' },
    ],
  },
]
const variants: ProductVariant[] = [
  { id: 'sage-s-r', options: { colour: 'sage', size: 's', fit: 'regular' }, soldOut: true },
  { id: 'sage-m-r', options: { colour: 'sage', size: 'm', fit: 'regular' }, left: 3 },
  { id: 'sage-l-r', options: { colour: 'sage', size: 'l', fit: 'regular' } },
  { id: 'sage-l-l', options: { colour: 'sage', size: 'l', fit: 'loose' }, price: '€44.00', was: '€52.00' },
  { id: 'clay-m-r', options: { colour: 'clay', size: 'm', fit: 'regular' } },
  { id: 'ink-l-l', options: { colour: 'ink', size: 'l', fit: 'loose' } },
]
const photo = (id: string, alt: string, value?: string): ProductPhoto => ({
  id,
  src: `/${id}.jpg`,
  full: `/${id}-large.jpg`,
  alt,
  width: 1200,
  height: 1500,
  value,
})
const photos = [
  photo('sage-front', 'The apron in sage, from the front', 'sage'),
  photo('sage-back', 'The apron in sage, from the back', 'sage'),
  photo('clay-front', 'The apron in clay, from the front', 'clay'),
  photo('detail', 'The brass buckle, close up'),
]

function header(props: Partial<ProductHeaderProps> = {}) {
  return (
    <ProductHeader
      id="apron-01"
      name="Linen work apron"
      price="€38.00"
      rating={{ value: 4.6, count: 128, source: 'our customers' }}
      photos={photos}
      options={options}
      variants={variants}
      action="/cart/add"
      formFields={<input type="hidden" name="csrf" value="t0k3n" />}
      note="Free delivery over €50"
      {...props}
    >
      <p>Heavy linen, cross-back straps.</p>
    </ProductHeader>
  )
}
const form = () => document.querySelector<HTMLFormElement>('[data-slot="product-form"]')!
const posted = () => [...new FormData(form()).entries()]

describe('ProductHeader', () => {
  it('names the product, posts the product, options, quantity, variant and your fields', async () => {
    const { container } = render(header())
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Linen work apron')
    expect(screen.getByRole('radiogroup', { name: /Colour/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Sage' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'M' })).toBeChecked()
    expect(form()).toHaveAttribute('action', '/cart/add')
    expect(form()).toHaveAttribute('method', 'post')
    expect(posted()).toEqual([
      ['product', 'apron-01'],
      ['variant', 'sage-m-r'],
      ['csrf', 't0k3n'],
      ['colour', 'sage'],
      ['size', 'm'],
      ['fit', 'regular'],
      ['quantity', '1'],
    ])
    expect(screen.getByText('Only 3 left')).toBeInTheDocument()
    expect(screen.getByText('Free delivery over €50')).toBeInTheDocument()
    expect(screen.getByText('Heavy linen, cross-back straps.')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('shows a variant’s own price, and turns the button into a disabled “Sold out”', async () => {
    render(header())
    await userEvent.click(screen.getByRole('radio', { name: 'L' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Loose' }))
    const price = document.querySelector('[data-slot="price"]')!
    expect(price).toHaveTextContent('Was €52.00, now €44.00')
    expect(screen.queryByText(/left$/)).toBeNull()
    // no S in the loose fit; in the regular fit S is sold out
    expect(screen.getByRole('radio', { name: 'S, Not available' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Regular' }))
    await userEvent.click(screen.getByRole('radio', { name: 'S, Sold out' }))
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled()
    expect(document.querySelector('[data-slot="price"]')).toHaveTextContent('€38.00')
  })

  it('keeps a value with no combination choosable, moves the others to one, and says so', async () => {
    render(header())
    const ink = screen.getByRole('radio', { name: 'Ink, Not available' })
    expect(ink).toBeEnabled()
    await userEvent.click(ink)
    expect(screen.getByRole('radio', { name: 'L' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Loose' })).toBeChecked()
    expect(document.querySelector('[data-slot="product-moved"]')).toHaveTextContent(
      'Size changed to L. Fit changed to Loose.',
    )
    expect(document.querySelector('[data-slot="product-moved"]')).toHaveAttribute('role', 'status')
    expect(posted()).toContainEqual(['variant', 'ink-l-l'])
    // the arrow keys reach every value: none is disabled
    await userEvent.click(screen.getByRole('radio', { name: /^S(,|$)/ }))
    expect(screen.getByRole('radio', { name: /^S(,|$)/ })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: /^M(,|$)/ })).toHaveFocus()
  })

  it('shows the chosen colour’s photos with the shared ones, and the dialog opens at the main photo', async () => {
    render(header())
    const thumbs = () =>
      [...document.querySelectorAll('[data-slot="product-thumb"] img')].map((i) => i.getAttribute('alt'))
    expect(thumbs()).toEqual([
      'The apron in sage, from the front',
      'The apron in sage, from the back',
      'The brass buckle, close up',
    ])
    await userEvent.click(screen.getByRole('radio', { name: 'Clay' }))
    expect(thumbs()).toEqual(['The apron in clay, from the front', 'The brass buckle, close up'])
    const second = document.querySelectorAll<HTMLAnchorElement>('[data-slot="product-thumb"]')[1]!
    expect(second).toHaveAttribute('href', '/detail-large.jpg')
    await userEvent.click(second)
    expect(second).toHaveAttribute('aria-current', 'true')
    const main = document.querySelector<HTMLAnchorElement>('[data-slot="product-photo-main"]')!
    expect(main).toHaveAccessibleName('The brass buckle, close up Open larger')
    await userEvent.click(main)
    const dialog = await screen.findByRole('dialog', { name: 'Photos' })
    expect(within(dialog).getByRole('img')).toHaveAttribute('alt', 'The brass buckle, close up')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Previous photo' }))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(main).toHaveFocus())
    expect(main).toHaveAccessibleName('The apron in clay, from the front Open larger')
  })

  it('keeps the quantity from 1 to the stock left, and to `maxQuantity`', async () => {
    const { rerender } = render(header())
    const quantity = screen.getByRole('textbox', { name: 'Quantity' })
    await userEvent.clear(quantity)
    await userEvent.type(quantity, '42')
    await userEvent.tab()
    expect(quantity).toHaveValue('3')
    await userEvent.click(screen.getByRole('button', { name: /Increase/ }))
    expect(quantity).toHaveValue('3')
    await userEvent.clear(quantity)
    await userEvent.tab()
    expect(quantity).toHaveValue('1')
    rerender(header({ variants: [], options: [], maxQuantity: 5 }))
    await userEvent.clear(quantity)
    await userEvent.type(quantity, '8')
    await userEvent.tab()
    expect(quantity).toHaveValue('5')
  })

  it('runs a React action with the form, keeps the choice after it, and announces your answer', async () => {
    const sent = vi.fn()
    let finish: () => void = () => {}
    const action = (data: FormData) =>
      new Promise<void>((resolve) => {
        sent(Object.fromEntries(data))
        finish = resolve
      })
    const { rerender } = render(header({ action }))
    await userEvent.click(screen.getByRole('radio', { name: 'L' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    await waitFor(() => expect(sent).toHaveBeenCalled())
    expect(sent.mock.calls[0]![0]).toMatchObject({
      product: 'apron-01',
      variant: 'sage-l-r',
      size: 'l',
      quantity: '1',
    })
    expect(await screen.findByRole('button', { name: 'Adding…' })).toBeInTheDocument()
    await act(async () => finish())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Add to cart' })).toBeEnabled())
    expect(screen.getByRole('radio', { name: 'L' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Sage' })).toBeChecked()
    rerender(header({ action, message: 'Added to your cart' }))
    expect(document.querySelector('[data-slot="product-message"]')).toHaveAttribute('role', 'status')
    expect(document.querySelector('[data-slot="product-message"]')).toHaveTextContent('Added to your cart')
    rerender(header({ action, message: 'That size just sold out', tone: 'danger' }))
    expect(screen.getByRole('alert')).toHaveTextContent('That size just sold out')
  })

  it('works with no options or variants, and with one photo', () => {
    render(header({ options: [], variants: [], photos: [photos[3]!] }))
    expect(posted()).toEqual([
      ['product', 'apron-01'],
      ['csrf', 't0k3n'],
      ['quantity', '1'],
    ])
    expect(document.querySelector('[data-slot="product-thumb"]')).toBeNull()
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeEnabled()
  })

  it('sends a working form in the server’s HTML: names, the chosen radios, the quantity, no variant yet', () => {
    const html = renderToString(header())
    expect(html).toMatch(/<form[^>]*action="\/cart\/add"[^>]*method="post"/)
    expect(html).toContain('name="product" value="apron-01"')
    expect(html).not.toContain('name="variant"')
    const inputs = html.match(/<input[^>]*>/g) ?? []
    const has = (...attrs: string[]) => inputs.some((tag) => attrs.every((a) => tag.includes(a)))
    expect(has('type="radio"', 'name="colour"', 'value="sage"', 'checked=""')).toBe(true)
    expect(has('type="radio"', 'name="size"', 'value="m"', 'checked=""')).toBe(true)
    expect(has('type="text"', 'name="quantity"', 'value="1"')).toBe(true)
    expect(has('type="hidden"', 'name="quantity"')).toBe(false)
    expect(html).toContain('href="/sage-front-large.jpg"')
  })
})
