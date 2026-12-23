import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { InviteForm } from './InviteForm.js'
import { InviteList } from './InviteList.js'
import { InvoiceList } from './InvoiceList.js'
import { MemberList, type Member } from './MemberList.js'
import { PaymentMethod } from './PaymentMethod.js'
import { PlanCard } from './PlanCard.js'
import { PlanPicker, type PlanOption } from './PlanPicker.js'
import { UsageMeters } from './UsageMeters.js'

const posted = () => vi.fn<(data: FormData) => void>()
const token = <input type="hidden" name="csrf" value="t1" />
const evil = 'javascript:alert(1)'

describe('PlanCard', () => {
  it('names the plan, its price and status in words, and links the app’s pages', async () => {
    const { container } = render(
      <PlanCard
        name="Shop"
        price="€24.00 a month"
        status="trial"
        statusDate="2027-04-01T00:00:00Z"
        features={['Three tills', 'Stock in two places']}
        actions={[
          { label: 'Change plan', href: '/plan' },
          { label: 'Cancel plan', href: evil },
        ]}
      />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Shop' })).toBeInTheDocument()
    expect(screen.getByText('€24.00 a month')).toBeInTheDocument()
    expect(screen.getByText('Trial ends 1 April 2027')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Change plan' })).toHaveAttribute('href', '/plan')
    expect(screen.getByRole('link', { name: 'Cancel plan' }).getAttribute('href')).not.toMatch(
      /javascript:alert/,
    )
    await expectNoAxeViolations(container)
  })

  it('words every status', () => {
    const { rerender } = render(<PlanCard name="Shop" status="past-due" />)
    expect(screen.getByText('Past due')).toBeInTheDocument()
    rerender(<PlanCard name="Shop" status="cancels" statusDate="2027-05-31" />)
    expect(screen.getByText('Cancels 31 May 2027')).toBeInTheDocument()
    rerender(<PlanCard name="Shop" status="active" />)
    expect(screen.getByText('Active')).toBeInTheDocument()
  })
})

describe('PaymentMethod', () => {
  it('shows the card as text, with the app’s Update link', async () => {
    const { container, rerender } = render(
      <PaymentMethod brand="Visa" last4="4242" expires="04/28" updateHref="/billing/card" />,
    )
    expect(screen.getByText('Visa ending 4242')).toBeInTheDocument()
    expect(screen.getByText('Expires 04/28')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Update' })).toHaveAttribute('href', '/billing/card')
    expect(container.querySelector('input')).toBeNull()
    await expectNoAxeViolations(container)
    rerender(<PaymentMethod brand="Visa" last4="4242" expires="01/25" expired />)
    expect(screen.getByText('Expired')).toBeInTheDocument()
  })
})

describe('InvoiceList', () => {
  it('lists invoices in a table, each with its status in words and a named link', async () => {
    const { container } = render(
      <InvoiceList
        invoices={[
          {
            id: 'i2',
            number: 'INV-0042',
            date: '2027-03-01',
            amount: '€24.00',
            status: 'open',
            href: '/inv/42',
          },
          { id: 'i1', number: 'INV-0041', date: '2027-02-01', amount: '€24.00', status: 'paid', href: evil },
          { id: 'i0', date: '2027-01-01', amount: '€0.00', status: 'void' },
        ]}
      />,
    )
    const table = screen.getByRole('table', { name: 'Invoices' })
    const rows = within(table).getAllByRole('row')
    expect(rows).toHaveLength(4)
    expect(rows[1]).toHaveTextContent('1 March 2027')
    expect(rows[1]).toHaveTextContent('Open')
    expect(rows[2]).toHaveTextContent('Paid')
    expect(screen.getByRole('link', { name: 'View invoice INV-0042' })).toHaveAttribute('href', '/inv/42')
    expect(screen.getByRole('link', { name: 'View invoice INV-0041' }).getAttribute('href')).not.toMatch(
      /javascript:alert/,
    )
    expect(within(rows[3]!).queryByRole('link')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('says when there are none', () => {
    render(<InvoiceList invoices={[]} />)
    expect(screen.getByText('No invoices yet.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).toBeNull()
  })
})

const plans: PlanOption[] = [
  {
    id: 'start',
    name: 'Start',
    prices: { monthly: '€12 a month', yearly: '€120 a year' },
    features: ['One till'],
  },
  {
    id: 'shop',
    name: 'Shop',
    prices: { monthly: '€24 a month', yearly: '€240 a year' },
    badge: 'Most chosen',
    description: 'For a shop with a few people.',
  },
]

describe('PlanPicker', () => {
  it('posts the chosen plan and interval; marks the plan in use', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <PlanPicker
        plans={plans}
        intervals={[
          { id: 'monthly', label: 'Monthly' },
          { id: 'yearly', label: 'Yearly' },
        ]}
        current="start"
        action={action}
        formFields={token}
      />,
    )
    const start = screen.getByRole('radio', { name: 'Start' })
    const shop = screen.getByRole('radio', { name: 'Shop' })
    expect(start).toBeChecked()
    expect(start).toBeRequired()
    expect(screen.getByText('Current plan')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Monthly' })).toBeChecked()
    // each plan carries a price for each interval; CSS shows the chosen one
    expect(container.querySelectorAll('[data-price]')).toHaveLength(4)
    expect(shop).toHaveAccessibleDescription(expect.stringContaining('For a shop with a few people.'))
    await user.click(screen.getByRole('radio', { name: 'Yearly' }))
    await user.click(shop)
    await user.click(screen.getByRole('button', { name: 'Change plan' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      csrf: 't1',
      interval: 'yearly',
      plan: 'shop',
    })
    await expectNoAxeViolations(container)
  })

  it('needs no interval switch for one way to pay, and still posts it', async () => {
    const user = userEvent.setup()
    const action = posted()
    render(
      <PlanPicker
        plans={plans}
        intervals={[{ id: 'yearly', label: 'Yearly' }]}
        defaultPlan="shop"
        action={action}
      />,
    )
    expect(screen.queryByRole('radio', { name: 'Yearly' })).toBeNull()
    expect(screen.getByText('€240 a year')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Change plan' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({ interval: 'yearly', plan: 'shop' })
  })
})

describe('UsageMeters', () => {
  it('draws each quota with its numbers in words and when it resets', async () => {
    const { container } = render(
      <UsageMeters
        usage={[
          { id: 'storage', label: 'Storage', used: 7.25, limit: 10, unit: 'GB', resets: '2027-04-01' },
          { id: 'seats', label: 'Seats', used: 5, limit: 5 },
        ]}
      />,
    )
    const storage = screen.getByRole('meter', { name: 'Storage' })
    expect(storage).toHaveAttribute('aria-valuetext', '7.3 of 10 GB')
    expect(screen.getByText('Resets 1 April 2027')).toBeInTheDocument()
    expect(screen.getByRole('meter', { name: 'Seats' })).toHaveAttribute('aria-valuetext', '5 of 5')
    await expectNoAxeViolations(container)
  })
})

const roles = [
  { id: 'owner', label: 'Owner' },
  { id: 'admin', label: 'Admin' },
  { id: 'member', label: 'Member' },
]
const members: Member[] = [
  { id: 'm1', name: 'Mari Tamm', email: 'mari@ladu.example', role: 'owner', you: true },
  { id: 'm2', name: 'Jaan Sepp', email: 'jaan@ladu.example', role: 'member' },
]

describe('MemberList', () => {
  it('marks you; changes a role with Save once it has changed; removes after a second step', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <MemberList members={members} roles={roles} action={action} formFields={token} />,
    )
    const [mine, jaan] = screen.getAllByRole('listitem')
    expect(mine).toHaveTextContent('You')
    expect(mine).toHaveTextContent('Owner')
    expect(within(mine!).queryByRole('combobox')).toBeNull()
    expect(within(mine!).queryByText('Remove')).toBeNull()
    const role = within(jaan!).getByRole('combobox', { name: 'Role for Jaan Sepp' })
    expect(role).toHaveValue('member')
    // once the page runs, Save waits until the role has changed
    expect(within(jaan!).queryByRole('button', { name: 'Save the role for Jaan Sepp' })).toBeNull()
    await user.selectOptions(role, 'admin')
    await user.click(within(jaan!).getByRole('button', { name: 'Save the role for Jaan Sepp' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      csrf: 't1',
      member: 'm2',
      role: 'admin',
      intent: 'role',
    })
    // the form's reset puts the role back and takes Save away
    await vi.waitFor(() => expect(role).toHaveValue('member'))
    expect(within(jaan!).queryByRole('button', { name: 'Save the role for Jaan Sepp' })).toBeNull()
    await user.click(within(jaan!).getByText('Remove'))
    expect(
      within(jaan!).getByText('Jaan Sepp loses access at once. You can invite them again.'),
    ).toBeVisible()
    await user.click(within(jaan!).getByRole('button', { name: 'Remove Jaan Sepp' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(2))
    expect(Object.fromEntries(action.mock.calls[1]![0])).toEqual({
      csrf: 't1',
      intent: 'remove',
      member: 'm2',
    })
    await expectNoAxeViolations(container)
  })

  it('sends Save with each role before the script, and only words when the visitor can’t edit', () => {
    const html = renderToString(<MemberList members={members} roles={roles} action="/team" />)
    expect(html.match(/value="role"/g)).toHaveLength(1)
    render(<MemberList members={members} roles={roles} action="/team" canEdit={false} />)
    expect(screen.queryByRole('combobox')).toBeNull()
    expect(screen.queryByText('Remove')).toBeNull()
    expect(screen.getByText('Member')).toBeInTheDocument()
  })
})

describe('MemberList before the script', () => {
  it('keeps Save for a role chosen before the page’s script ran', async () => {
    const ui = <MemberList members={members} roles={roles} action="/team" />
    const container = document.createElement('div')
    container.innerHTML = renderToString(ui)
    document.body.append(container)
    const select = container.querySelector<HTMLSelectElement>('select[name="role"]')!
    select.value = 'admin'
    const recoverable = vi.fn()
    await act(async () => {
      hydrateRoot(container, ui, { onRecoverableError: recoverable })
    })
    expect(recoverable).not.toHaveBeenCalled()
    expect(select).toHaveValue('admin')
    expect(within(container).getByRole('button', { name: 'Save the role for Jaan Sepp' })).toBeInTheDocument()
    container.remove()
  })
})

describe('InviteForm', () => {
  it('posts the addresses and a role', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <InviteForm roles={roles} defaultRole="member" action={action} formFields={token} />,
    )
    const emails = screen.getByRole('textbox', { name: /Email addresses/ })
    expect(emails).toHaveAttribute('type', 'email')
    expect(emails).toHaveAttribute('multiple')
    expect(emails).toHaveAccessibleDescription('Separate addresses with commas.')
    expect(screen.getByRole('combobox', { name: 'Role' })).toHaveValue('member')
    await user.type(emails, 'jaan@ladu.example, kai@ladu.example')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Role' }), 'admin')
    await user.click(screen.getByRole('button', { name: 'Send invites' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      csrf: 't1',
      // the browser drops the spaces round the commas of an email field that takes several
      emails: 'jaan@ladu.example,kai@ladu.example',
      role: 'admin',
    })
    await expectNoAxeViolations(container)
  })

  it('shows the app’s errors and focuses the first', () => {
    render(
      <InviteForm
        roles={roles}
        action="/invite"
        errors={{ emails: 'kai@ladu is not an address', role: 'Pick a role' }}
        defaultValues={{ emails: 'kai@ladu' }}
      />,
    )
    const emails = screen.getByRole('textbox', { name: /Email addresses/ })
    expect(emails).toHaveFocus()
    expect(emails).toHaveAccessibleDescription(expect.stringContaining('kai@ladu is not an address'))
    const role = screen.getByRole('combobox', { name: 'Role' })
    expect(role).toHaveAttribute('aria-invalid', 'true')
    expect(role).toHaveAccessibleDescription('Pick a role')
    fireEvent.change(role, { target: { value: 'admin' } })
    expect(role).not.toHaveAttribute('aria-invalid')
  })
})

describe('InviteList', () => {
  it('resends or revokes each invite, naming the address', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <InviteList
        action={action}
        formFields={token}
        invites={[
          { id: 'v1', email: 'kai@ladu.example', role: 'Member', sent: '2027-03-10T08:00:00Z' },
          {
            id: 'v2',
            email: 'liis@ladu.example',
            role: 'Admin',
            sent: '2027-02-01T08:00:00Z',
            expired: true,
          },
        ]}
      />,
    )
    const [kai, liis] = screen.getAllByRole('listitem')
    expect(kai).toHaveTextContent('Member · Sent 10 March 2027Resend')
    expect(liis).toHaveTextContent('Expired')
    await user.click(screen.getByRole('button', { name: 'Resend the invite to liis@ladu.example' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      csrf: 't1',
      invite: 'v2',
      intent: 'resend',
    })
    await user.click(screen.getByRole('button', { name: 'Revoke the invite to kai@ladu.example' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(2))
    expect(Object.fromEntries(action.mock.calls[1]![0])).toEqual({
      csrf: 't1',
      invite: 'v1',
      intent: 'revoke',
    })
    await act(async () => {})
    await expectNoAxeViolations(container)
  })
})
