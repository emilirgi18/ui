import { act, render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Cart, type CartLine } from './Cart.js'
import { ProductHeader } from './ProductHeader.js'
import type { ProductOption, ProductVariant } from './product-options.js'
import { RatingInput } from './RatingInput.js'

// What a visitor chooses and types between the server's HTML and the page's script. React keeps it
// in the DOM while it hydrates; each part takes it then, or the next render would put it back.

const mounted: HTMLElement[] = []
afterEach(() => {
  for (const el of mounted.splice(0)) el.remove()
})

/** The server's HTML, changed by `visitor` before the script runs, then hydrated. */
async function hydrate(ui: ReactNode, visitor: (page: HTMLElement) => void) {
  const page = document.createElement('div')
  page.innerHTML = renderToString(ui)
  document.body.append(page)
  mounted.push(page)
  visitor(page)
  await act(async () => {
    hydrateRoot(page, ui)
  })
  // the render after hydration, which would put every input back
  await act(async () => {})
  return page
}

const type = (input: HTMLInputElement | null | undefined, text: string) => {
  if (!input) throw new Error('no input')
  input.value = text
}
const radio = (page: HTMLElement, name: string, value: string) => {
  const input = page.querySelector<HTMLInputElement>(`input[type="radio"][name="${name}"][value="${value}"]`)
  if (!input) throw new Error(`no ${name}=${value}`)
  input.checked = true
}
const selected = (page: HTMLElement, name: string) =>
  [...page.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`)]
    .filter((i) => i.closest('label')?.hasAttribute('data-selected'))
    .map((i) => i.value)

const options: ProductOption[] = [
  {
    name: 'glaze',
    label: 'Glaze',
    kind: 'swatch',
    values: [
      { id: 'sage', label: 'Sage', color: '#8a9a5b' },
      { id: 'ink', label: 'Ink', color: '#22304a' },
    ],
  },
  {
    name: 'size',
    label: 'Size',
    values: [
      { id: '300', label: '300 ml' },
      { id: '450', label: '450 ml' },
    ],
  },
]
// ink comes only in 450 ml
const variants: ProductVariant[] = [
  { id: 'sage-300', options: { glaze: 'sage', size: '300' } },
  { id: 'sage-450', options: { glaze: 'sage', size: '450' } },
  { id: 'ink-450', options: { glaze: 'ink', size: '450' } },
]
const product = (
  <ProductHeader
    id="mug"
    name="Mug"
    price="€24.00"
    photos={[{ id: 'a', src: '/a.jpg', alt: 'A mug', width: 800, height: 1000, full: '/a-large.jpg' }]}
    options={options}
    variants={variants}
    action="/cart"
  />
)

describe('choices and quantities made before the page’s script runs', () => {
  it('ProductHeader keeps the options and quantity, moving what the choice needs', async () => {
    const page = await hydrate(product, (p) => {
      radio(p, 'glaze', 'ink')
      type(p.querySelector<HTMLInputElement>('input[name="quantity"]'), '2')
    })
    expect(selected(page, 'glaze')).toEqual(['ink'])
    expect(selected(page, 'size')).toEqual(['450'])
    expect(page.querySelector('[data-slot="product-moved"]')).toHaveTextContent('Size changed to 450 ml.')
    expect(page.querySelector('input[name="variant"]')).toHaveValue('ink-450')
    expect(page.querySelector('input[name="quantity"]')).toHaveValue('2')
  })

  it('ProductHeader changes nothing when the visitor did nothing', async () => {
    const page = await hydrate(product, () => {})
    expect(selected(page, 'glaze')).toEqual(['sage'])
    expect(selected(page, 'size')).toEqual(['300'])
    expect(page.querySelector('[data-slot="product-moved"]')).toBeEmptyDOMElement()
    expect(page.querySelector('input[name="quantity"]')).toHaveValue('1')
  })

  const lines: CartLine[] = [
    { id: 'l1', name: 'Mug', price: '€24.00', quantity: 2 },
    { id: 'l2', name: 'Jug', price: '€32.00', quantity: 5, maxQuantity: 3 },
  ]
  const quantities = (page: HTMLElement) =>
    [...page.querySelectorAll<HTMLInputElement>('input[name="quantity"]')].map((i) => i.value)

  it('Cart keeps a typed quantity, and posts it after the pause with a React action', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const sent = vi.fn()
      const page = await hydrate(
        <Cart lines={lines} action={(data) => sent(data.getAll('quantity'))} />,
        (p) => type(p.querySelectorAll<HTMLInputElement>('input[name="quantity"]')[0], '4'),
      )
      expect(quantities(page)).toEqual(['4', '3'])
      await act(async () => {
        vi.advanceTimersByTime(700)
      })
      expect(sent).toHaveBeenCalledTimes(1)
      expect(sent).toHaveBeenLastCalledWith(['4', '3'])
    } finally {
      vi.useRealTimers()
    }
  })

  it('Cart posts nothing by itself when nothing was typed, even where it shows a line’s top', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const sent = vi.fn()
      const page = await hydrate(<Cart lines={lines} action={sent} />, () => {})
      expect(quantities(page)).toEqual(['2', '3'])
      await act(async () => {
        vi.advanceTimersByTime(700)
      })
      expect(sent).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('RatingInput keeps the star and tells the app', async () => {
    const changed = vi.fn()
    const page = await hydrate(<RatingInput onChange={changed} />, (p) => radio(p, 'rating', '4'))
    expect(selected(page, 'rating')).toEqual(['4'])
    expect(page.querySelector('[data-slot="rating-input-value"]')).toHaveTextContent('4 stars')
    expect(changed).toHaveBeenCalledWith(4)
  })
})

describe('the look before the page’s script runs', () => {
  it('follows the native radios and focus on the server, and React Aria’s state after', () => {
    const html = renderToString(product) + renderToString(<RatingInput />)
    expect(html).toContain('has-checked:border-ink')
    expect(html).toContain('group-has-checked/swatch:stroke-ink')
    expect(html).toContain('[label:has(~label_input:checked)_&amp;]:fill-ink')
    expect(html).toContain('has-focus-visible:outline-2')
    expect(html).not.toContain('data-selected:border-ink')

    const { container } = render(
      <>
        {product}
        <RatingInput />
      </>,
    )
    expect(container.innerHTML).not.toContain('has-checked:')
    expect(container.innerHTML).toContain('data-selected:border-ink')
    expect(container.innerHTML).toContain('data-focus-visible:outline-2')
  })
})
