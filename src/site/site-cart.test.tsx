import { act, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Cart, type CartLine, type CartProps } from './Cart.js'
import { CartLink } from './CartLink.js'
import { OrderSummary } from './OrderSummary.js'

const rows = [
  { label: 'Subtotal', value: '€72.00' },
  { label: 'Shipping', value: 'Free' },
  { label: 'Discount (SPRING)', value: '−€5.00', tone: 'discount' as const },
]

describe('OrderSummary', () => {
  it('lists the app’s rows and total exactly as given, adding nothing up', async () => {
    const { container } = render(
      <OrderSummary
        rows={rows}
        total={{ label: 'Total', value: '€67.00' }}
        note="Taxes included"
        checkout={{ label: 'Go to checkout', href: '/checkout' }}
      />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Order summary' })).toBeInTheDocument()
    const terms = [...container.querySelectorAll('dt')].map((dt) => dt.textContent)
    const values = [...container.querySelectorAll('dd')].map((dd) => dd.textContent)
    expect(terms).toEqual(['Subtotal', 'Shipping', 'Discount (SPRING)', 'Total'])
    expect(values).toEqual(['€72.00', 'Free', '−€5.00', '€67.00'])
    expect(screen.getByText('−€5.00')).toHaveClass('text-success')
    expect(screen.getByText('Taxes included')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to checkout' })).toHaveAttribute('href', '/checkout')
    expect(container.querySelector('form')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('its code field posts `code` and the app’s own fields in a form of its own', async () => {
    const { container } = render(
      <OrderSummary
        rows={rows}
        total={{ label: 'Total', value: '€67.00' }}
        headingLevel={3}
        code={{ action: '/cart/code', formFields: <input type="hidden" name="csrf" value="t0k3n" /> }}
      />,
    )
    const form = container.querySelector('form')!
    expect(form).toHaveAttribute('action', '/cart/code')
    expect(form).toHaveAttribute('method', 'post')
    const field = screen.getByRole('textbox', { name: 'Discount code' })
    expect(field).toHaveAttribute('name', 'code')
    ;(field as HTMLInputElement).value = 'SPRING'
    expect([...new FormData(form).entries()]).toEqual([
      ['csrf', 't0k3n'],
      ['code', 'SPRING'],
    ])
    expect(within(form).getByRole('button', { name: 'Apply' })).toHaveAttribute('type', 'submit')
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('announces the app’s answer: a status, or an alert with the field marked when refused', () => {
    const { rerender } = render(
      <OrderSummary
        rows={rows}
        total={{ label: 'Total', value: '€67.00' }}
        code={{ action: '/c', message: 'Code SPRING applied' }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Code SPRING applied')
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid')
    rerender(
      <OrderSummary
        rows={rows}
        total={{ label: 'Total', value: '€67.00' }}
        code={{ action: '/c', message: 'That code has ended', tone: 'danger' }}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('That code has ended')
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('CartLink', () => {
  it('is named by its count, which shows in a badge hidden from screen readers', async () => {
    const { container, rerender } = render(<CartLink href="/cart" count={2} />)
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toHaveAttribute('href', '/cart')
    expect(container.querySelector('[data-slot="cart-count"]')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('[data-slot="cart-count"]')).toHaveTextContent('2')
    await expectNoAxeViolations(container)
    rerender(<CartLink href="/cart" count={1} />)
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument()
    rerender(<CartLink href="/cart" count={0} />)
    expect(screen.getByRole('link', { name: 'Cart' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="cart-count"]')).toBeNull()
    rerender(<CartLink href="/cart" count={140} />)
    expect(screen.getByRole('link', { name: 'Cart, 140 items' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="cart-count"]')).toHaveTextContent('99+')
  })

  it('takes its words from labels', () => {
    const { rerender } = render(
      <CartLink
        href="/ostukorv"
        count={3}
        labels={{
          empty: 'Ostukorv',
          count: { one: 'Ostukorv, {count} toode', other: 'Ostukorv, {count} toodet' },
        }}
      />,
    )
    expect(screen.getByRole('link', { name: 'Ostukorv, 3 toodet' })).toBeInTheDocument()
    rerender(<CartLink href="/ostukorv" count={0} labels={{ empty: 'Ostukorv' }} />)
    expect(screen.getByRole('link', { name: 'Ostukorv' })).toBeInTheDocument()
  })
})

const cartLines: CartLine[] = [
  {
    id: 'l1',
    name: 'Stoneware mug',
    href: '/mug',
    photo: { src: '/mug.jpg', alt: '', width: 600, height: 600 },
    options: ['Glaze: Sage', 'Size: 300 ml'],
    price: '€24.00',
    was: '€30.00',
    total: '€48.00',
    quantity: 2,
    maxQuantity: 3,
  },
  { id: 'l2', name: 'Milk jug', price: '€32.00', total: '€32.00', quantity: 1 },
  { id: 'l3', name: 'Dinner plate', price: '€34.00', total: '€136.00', quantity: 4 },
]

function cart(props: Partial<CartProps> = {}) {
  return (
    <Cart
      lines={cartLines}
      action="/cart"
      formFields={<input type="hidden" name="csrf" value="t0k3n" />}
      summary={<OrderSummary rows={rows} total={{ label: 'Total', value: '€216.00' }} />}
      {...props}
    />
  )
}
const cartForm = () => document.querySelector<HTMLFormElement>('[data-slot="cart-form"]')!
const quantityOf = (name: string) => screen.getByRole('textbox', { name: `Quantity for ${name}` })

describe('Cart', () => {
  it('a line per product, posted as pairs of line and quantity, with the summary beside the form', async () => {
    const { container } = render(cart())
    const [mug] = screen.getAllByRole('listitem').filter((li) => li.dataset.slot === 'cart-line')
    expect(within(mug!).getByRole('link', { name: 'Stoneware mug' })).toHaveAttribute('href', '/mug')
    expect(mug).toHaveTextContent('Glaze: Sage · Size: 300 ml')
    expect(mug).toHaveTextContent('Was €30.00, now €24.00')
    expect(mug).toHaveTextContent('€48.00')
    expect(quantityOf('Stoneware mug')).toHaveValue('2')
    expect(screen.getByRole('button', { name: 'Remove Stoneware mug' })).toHaveAttribute('value', 'l1')
    expect(cartForm()).toHaveAttribute('action', '/cart')
    expect(cartForm()).toHaveAttribute('method', 'post')
    const data = new FormData(cartForm())
    expect(data.getAll('line')).toEqual(['l1', 'l2', 'l3'])
    expect(data.getAll('quantity')).toEqual(['2', '1', '4'])
    expect(data.get('csrf')).toBe('t0k3n')
    // OrderSummary has its own form for the code: outside the cart's
    expect(cartForm()).not.toContainElement(container.querySelector('[data-slot="order-summary"]'))
    expect(screen.getByRole('button', { name: 'Update cart' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('with a URL, waits for “Update cart”; Enter in a quantity updates and never removes a line', async () => {
    const posts: [string, string][][] = []
    render(cart())
    cartForm().addEventListener('submit', (event) => {
      event.preventDefault()
      posts.push([...new FormData(cartForm(), event.submitter).entries()] as [string, string][])
    })
    const jug = quantityOf('Milk jug')
    await userEvent.clear(jug)
    await userEvent.type(jug, '3')
    await new Promise((resolve) => setTimeout(resolve, 700))
    expect(posts).toHaveLength(0)
    await userEvent.type(jug, '{Enter}')
    expect(posts).toHaveLength(1)
    expect(posts[0]).toContainEqual(['intent', 'update'])
    expect(posts[0]!.some(([key]) => key === 'remove')).toBe(false)
    expect(posts[0]!.filter(([key]) => key === 'quantity').map(([, v]) => v)).toEqual(['2', '3', '4'])
    await userEvent.click(screen.getByRole('button', { name: 'Remove Dinner plate' }))
    expect(posts[1]).toContainEqual(['remove', 'l3'])
    expect(posts[1]!.some(([key]) => key === 'intent')).toBe(false)
  })

  it('with a React action, posts a changed quantity by itself once, after a pause, and hides “Update cart”', async () => {
    const sent = vi.fn()
    render(
      cart({ action: (data) => sent(Object.fromEntries([...data.entries()].filter(([k]) => k !== 'line'))) }),
    )
    expect(screen.queryByRole('button', { name: 'Update cart' })).toBeNull()
    const plate = screen.getAllByRole('listitem')[2]!
    const more = within(plate).getByRole('button', { name: /Increase/ })
    await userEvent.click(more)
    await userEvent.click(more)
    expect(sent).not.toHaveBeenCalled()
    await waitFor(() => expect(sent).toHaveBeenCalledTimes(1), { timeout: 2000 })
    expect(sent.mock.calls[0]![0]).toMatchObject({ intent: 'update', csrf: 't0k3n' })
    const data = new FormData(cartForm())
    expect(data.getAll('quantity')).toEqual(['2', '1', '6'])
    await new Promise((resolve) => setTimeout(resolve, 700))
    expect(sent).toHaveBeenCalledTimes(1)
  })

  it('with a React action, Enter posts at once and the waiting timed post is dropped', async () => {
    const sent = vi.fn()
    render(cart({ action: (data) => sent(data.getAll('quantity')) }))
    const jug = quantityOf('Milk jug')
    await userEvent.clear(jug)
    await userEvent.type(jug, '2{Enter}')
    await waitFor(() => expect(sent).toHaveBeenCalledTimes(1))
    expect(sent).toHaveBeenLastCalledWith(['2', '2', '4'])
    await new Promise((resolve) => setTimeout(resolve, 800))
    expect(sent).toHaveBeenCalledTimes(1)
  })

  it('keeps a quantity within 1 and the line’s top, and takes the app’s quantities when its lines change', async () => {
    const { rerender } = render(cart())
    const mug = quantityOf('Stoneware mug')
    await userEvent.clear(mug)
    await userEvent.type(mug, '9')
    await userEvent.tab()
    expect(mug).toHaveValue('3')
    rerender(cart({ lines: cartLines.map((line) => (line.id === 'l1' ? { ...line, quantity: 1 } : line)) }))
    expect(quantityOf('Stoneware mug')).toHaveValue('1')
  })

  it('after Remove, says “Removing…” until the new lines come, then moves focus to the next line', async () => {
    let finish: () => void = () => {}
    const sent = vi.fn()
    const action = (data: FormData) =>
      new Promise<void>((resolve) => {
        sent(data.get('remove'))
        finish = resolve
      })
    const { rerender } = render(cart({ action }))
    const remove = screen.getByRole('button', { name: 'Remove Milk jug' })
    await userEvent.click(remove)
    await waitFor(() => expect(sent).toHaveBeenCalledWith('l2'))
    expect(remove).toHaveTextContent('Removing…')
    expect(remove).toHaveAttribute('aria-disabled', 'true')
    expect(remove).toHaveFocus()
    await act(async () => finish())
    const left = cartLines.filter((line) => line.id !== 'l2')
    rerender(cart({ action, lines: left }))
    await waitFor(() => expect(quantityOf('Dinner plate')).toHaveFocus())
  })

  it('moves focus to the last line after removing the last, and to the heading when the cart empties', async () => {
    const action = vi.fn()
    const { rerender } = render(cart({ action }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove Dinner plate' }))
    await waitFor(() => expect(action).toHaveBeenCalled())
    rerender(cart({ action, lines: cartLines.slice(0, 2) }))
    await waitFor(() => expect(quantityOf('Milk jug')).toHaveFocus())
    rerender(cart({ action, lines: [cartLines[0]!] }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove Stoneware mug' }))
    await waitFor(() => expect(action).toHaveBeenCalledTimes(2))
    rerender(cart({ action, lines: [], message: 'Stoneware mug removed' }))
    const heading = screen.getByRole('heading', { name: 'Your cart is empty' })
    await waitFor(() => expect(heading).toHaveFocus())
    expect(screen.getByRole('link', { name: 'Back to the shop' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('status')).toHaveTextContent('Stoneware mug removed')
    expect(document.querySelector('[data-slot="order-summary"]')).toBeNull()
  })

  it('names its controls with the line’s name as written, dollar signs included', () => {
    render(cart({ lines: [{ ...cartLines[1]!, name: 'Gift card $$ & $& more' }] }))
    expect(screen.getByRole('button', { name: 'Remove Gift card $$ & $& more' })).toBeInTheDocument()
    expect(quantityOf('Gift card $$ & $& more')).toBeInTheDocument()
  })

  it('moves focus to your own empty state when it has no heading', async () => {
    const action = vi.fn()
    const empty = <p>Nothing here yet.</p>
    const { rerender } = render(cart({ action, lines: [cartLines[1]!], empty }))
    await userEvent.click(screen.getByRole('button', { name: 'Remove Milk jug' }))
    await waitFor(() => expect(action).toHaveBeenCalled())
    rerender(cart({ action, lines: [], empty }))
    await waitFor(() => expect(document.querySelector('[data-slot="cart-empty"]')).toHaveFocus())
  })

  it('takes your own empty state, link and words, and shows an error as an alert', () => {
    const { rerender } = render(cart({ lines: [], empty: <p>Nothing here yet.</p> }))
    expect(screen.getByText('Nothing here yet.')).toBeInTheDocument()
    rerender(
      cart({ lines: [], shopHref: '/pood', labels: { empty: 'Ostukorv on tühi', back: 'Tagasi poodi' } }),
    )
    expect(screen.getByRole('heading', { name: 'Ostukorv on tühi' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Tagasi poodi' })).toHaveAttribute('href', '/pood')
    rerender(cart({ message: 'Only 3 mugs left', tone: 'danger' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Only 3 mugs left')
  })

  it('sends a working form in the server’s HTML: the pairs, Remove buttons and “Update cart”', () => {
    const html = renderToString(cart({ action: async () => {} }))
    const inputs = html.match(/<input[^>]*>/g) ?? []
    const has = (...attrs: string[]) => inputs.some((tag) => attrs.every((a) => tag.includes(a)))
    expect(has('type="hidden"', 'name="line"', 'value="l1"')).toBe(true)
    expect(has('type="text"', 'name="quantity"', 'value="4"')).toBe(true)
    const buttons = html.match(/<button[^>]*>/g) ?? []
    expect(buttons.some((tag) => tag.includes('name="remove"') && tag.includes('value="l2"'))).toBe(true)
    // before the page runs, even with a React action, "Update cart" is the way
    expect(html).toContain('Update cart')
    // the default button comes first, so Enter updates
    expect(html.indexOf('name="intent"')).toBeLessThan(html.indexOf('name="remove"'))
  })
})
