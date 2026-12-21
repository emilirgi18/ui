import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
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
