import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { FAQ } from './FAQ.js'
import { Pricing, type PricingPlan } from './Pricing.js'

const plans: PricingPlan[] = [
  {
    id: 'solo',
    name: 'Solo',
    price: '€0',
    period: 'for one person',
    features: ['One user'],
    action: { label: 'Start free', href: '/signup' },
  },
  {
    id: 'team',
    name: 'Team',
    price: '€12',
    period: 'per user a month',
    yearly: { price: '€120', period: 'per user a year', href: '/signup?period=year' },
    features: ['Ten users', 'Reminders'],
    action: { label: 'Start a trial', href: '/signup?plan=team' },
    highlight: 'Most teams pick this',
  },
]

const questions = [
  { id: 'refunds', question: 'Can I get a refund?', answer: <p>Within 30 days.</p> },
  { id: 'export', question: 'Can I take my data?', answer: <p>As CSV, any time.</p> },
  { id: 'vat', question: 'Is VAT included?', answer: <p>No.</p> },
]

describe('Pricing', () => {
  it('without billing: one price per plan, no switch, no period markers', () => {
    const { container } = render(<Pricing plans={plans} />)
    expect(screen.queryByRole('group')).toBeNull()
    expect(screen.queryAllByRole('radio')).toHaveLength(0)
    expect(container.querySelectorAll('[data-slot="plan-price"]')).toHaveLength(2)
    expect(container.querySelector('[data-period]')).toBeNull()
    expect(screen.queryByText('€120')).toBeNull()
  })

  it('billing: a named group of two radios; both prices and both buttons, marked by period', async () => {
    const { container } = render(<Pricing id="plans" billing={{ note: 'Two months free' }} plans={plans} />)
    const group = screen.getByRole('group', { name: 'Billing period' })
    const monthly = within(group).getByRole('radio', { name: 'Monthly' })
    const yearly = within(group).getByRole('radio', { name: 'Yearly Two months free' })
    expect(monthly).toBeChecked()
    expect(yearly).not.toBeChecked()
    expect(monthly).toHaveAttribute('name', 'plans-billing')
    const team = screen
      .getAllByRole('listitem')
      .find((li) => li.getAttribute('data-slot') === 'plan' && li.textContent?.includes('Team'))!
    expect(team.querySelector('[data-period="monthly"]')).toHaveTextContent('€12per user a month')
    expect(team.querySelector('[data-period="yearly"]')).toHaveTextContent('€120per user a year')
    const buttons = within(team).getAllByRole('link', { name: 'Start a trial' })
    expect(buttons.map((b) => [b.getAttribute('data-period'), b.getAttribute('href')])).toEqual([
      ['monthly', '/signup?plan=team'],
      ['yearly', '/signup?period=year'],
    ])
    // a plan without a yearly price shows its one price under both
    const solo = container.querySelector('[data-slot="plan"]')!
    expect(solo.querySelector('[data-period]')).toBeNull()
    expect(solo.querySelectorAll('[data-slot="plan-price"]')).toHaveLength(1)
    await userEvent.click(screen.getByText('Yearly'))
    expect(yearly).toBeChecked()
    expect(monthly).not.toBeChecked()
    await expectNoAxeViolations(container)
  })

  it('billing: defaultPeriod picks the radio checked on load', () => {
    render(<Pricing id="plans" billing={{ defaultPeriod: 'yearly' }} plans={plans} />)
    expect(screen.getByRole('radio', { name: 'Yearly' })).toBeChecked()
  })

  it('two blocks on one page switch apart', async () => {
    render(
      <>
        <Pricing id="a" billing={{}} plans={plans} />
        <Pricing id="b" billing={{}} plans={plans} />
      </>,
    )
    const [, yearlyA] = screen.getAllByRole('radio').slice(0, 2)
    const [monthlyB] = screen.getAllByRole('radio').slice(2)
    await userEvent.click(yearlyA!)
    expect(yearlyA).toBeChecked()
    expect(monthlyB).toBeChecked()
  })

  it('one plan: a single wide card, features before the button in reading order', async () => {
    const { container } = render(<Pricing plans={[plans[1]!]} />)
    expect(container.querySelector('[data-slot="pricing"]')).toHaveAttribute('data-plans', '1')
    const cards = container.querySelectorAll('[data-slot="plan"]')
    expect(cards).toHaveLength(1)
    const features = within(cards[0] as HTMLElement).getByText('Reminders')
    const button = within(cards[0] as HTMLElement).getByRole('link', { name: 'Start a trial' })
    expect(features.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await expectNoAxeViolations(container)
  })
})

describe('FAQ', () => {
  it('rows by default, as before', () => {
    const { container } = render(<FAQ items={questions} />)
    const faq = container.querySelector('[data-slot="faq"]')
    expect(faq).toHaveAttribute('data-layout', 'rows')
    expect(container.querySelector('[data-slot="faq-aside"]')).toBeNull()
    expect(container.firstElementChild).toBe(faq)
  })

  it('columns: each question above its answer; every answer showing', async () => {
    const { container } = render(<FAQ layout="columns" items={questions} />)
    expect(container.querySelector('[data-slot="faq"]')).toHaveAttribute('data-layout', 'columns')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3)
    expect(screen.getByText('As CSV, any time.')).toBeVisible()
    expect(container.querySelector('#export')).toHaveAttribute('data-slot', 'faq-item')
    await expectNoAxeViolations(container)
  })

  it('aside: the box after the questions in reading order', async () => {
    const { container } = render(
      <FAQ
        items={questions}
        aside={
          <div>
            <h3>Still have a question?</h3>
            <a href="/contact">Write to us</a>
          </div>
        }
      />,
    )
    const aside = container.querySelector('[data-slot="faq-aside"]')!
    expect(aside).toContainElement(screen.getByRole('link', { name: 'Write to us' }))
    const last = screen.getByText('No.')
    expect(last.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await expectNoAxeViolations(container)
  })
})
