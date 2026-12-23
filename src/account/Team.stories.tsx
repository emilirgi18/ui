import type { Meta, StoryObj } from '@storybook/react-vite'
import { SettingsSection } from '../forms/SettingsSection.js'
import { InviteForm } from './InviteForm.js'
import { InviteList } from './InviteList.js'
import { InvoiceList, type Invoice } from './InvoiceList.js'
import { MemberList, type Member } from './MemberList.js'
import { PaymentMethod } from './PaymentMethod.js'
import { PlanCard } from './PlanCard.js'
import { PlanPicker, type PlanOption } from './PlanPicker.js'
import { UsageMeters } from './UsageMeters.js'

const meta = {
  title: 'Account/Billing and team',
  component: PlanCard,
} satisfies Meta<typeof PlanCard>
export default meta
type Story = StoryObj<typeof meta>

const invoices: Invoice[] = [
  { id: 'i5', number: 'INV-0045', date: '2027-03-01', amount: '€24.00', status: 'open', href: '#' },
  { id: 'i4', number: 'INV-0044', date: '2027-02-01', amount: '€24.00', status: 'failed', href: '#' },
  { id: 'i3', number: 'INV-0043', date: '2027-01-01', amount: '€24.00', status: 'paid', href: '#' },
  { id: 'i2', number: 'INV-0042', date: '2026-12-01', amount: '€12.00', status: 'paid', href: '#' },
  { id: 'i1', number: 'INV-0041', date: '2026-11-01', amount: '€0.00', status: 'void', href: '#' },
]

/** A billing page: the plan in use, what's used, the card on file and the invoices. */
export const BillingPage: Story = {
  args: { name: 'Shop' },
  render: () => (
    <div className="flex max-w-3xl flex-col gap-10">
      <SettingsSection id="plan" title="Plan">
        <PlanCard
          name="Shop"
          price="€24.00 a month"
          status="trial"
          statusDate="2027-04-01"
          headingLevel={3}
          features={['Three tills', 'Stock in two places', 'Five people on the team']}
          actions={[
            { label: 'Change plan', href: '#' },
            { label: 'Cancel plan', href: '#' },
          ]}
        />
      </SettingsSection>
      <SettingsSection id="usage" title="Usage" description="What the Shop plan allows this month.">
        <UsageMeters
          usage={[
            { id: 'storage', label: 'Photo storage', used: 7.2, limit: 10, unit: 'GB', resets: '2027-04-01' },
            { id: 'seats', label: 'People', used: 5, limit: 5 },
            { id: 'orders', label: 'Online orders', used: 412, limit: 1000, resets: '2027-04-01' },
          ]}
        />
      </SettingsSection>
      <SettingsSection id="card" title="Payment method">
        <PaymentMethod brand="Visa" last4="4242" expires="04/28" updateHref="#" />
      </SettingsSection>
      <SettingsSection id="invoices" title="Invoices">
        <InvoiceList invoices={invoices} />
      </SettingsSection>
    </div>
  ),
}

/** Each status a plan can be in. */
export const PlanStatuses: Story = {
  args: { name: 'Shop' },
  render: () => (
    <div className="grid max-w-4xl gap-4 md:grid-cols-2">
      <PlanCard name="Start" price="€12.00 a month" status="active" headingLevel={3} />
      <PlanCard
        name="Shop"
        price="€24.00 a month"
        status="past-due"
        headingLevel={3}
        actions={[{ label: 'Update card', href: '#' }]}
      />
      <PlanCard
        name="Shop"
        price="€240.00 a year"
        status="cancels"
        statusDate="2027-05-31"
        headingLevel={3}
      />
      <PaymentMethod brand="Mastercard" last4="5100" expires="01/25" expired updateHref="#" />
    </div>
  ),
}

const plans: PlanOption[] = [
  {
    id: 'start',
    name: 'Start',
    prices: { monthly: '€12 a month', yearly: '€120 a year' },
    description: 'One till and the web shop.',
    features: ['One till', '2 GB of photos'],
  },
  {
    id: 'shop',
    name: 'Shop',
    prices: { monthly: '€24 a month', yearly: '€240 a year' },
    description: 'For a shop with a few people.',
    features: ['Three tills', 'Stock in two places', '10 GB of photos'],
    badge: 'Most chosen',
  },
  {
    id: 'chain',
    name: 'Chain',
    prices: { monthly: '€60 a month', yearly: '€600 a year' },
    description: 'Several shops, one stock list.',
    features: ['Unlimited tills', 'Stock in every shop', '100 GB of photos'],
  },
]

/** Choose a plan: radio cards, and a switch that shows each price monthly or yearly with no script. */
export const ChoosePlan: Story = {
  args: { name: 'Shop' },
  render: () => (
    <div className="max-w-5xl">
      <PlanPicker
        plans={plans}
        current="start"
        intervals={[
          { id: 'monthly', label: 'Monthly' },
          { id: 'yearly', label: 'Yearly' },
        ]}
        action="#"
      />
    </div>
  ),
}

const members: Member[] = [
  { id: 'm1', name: 'Mari Tamm', email: 'mari@ladu.example', role: 'owner', you: true },
  { id: 'm2', name: 'Jaan Sepp', email: 'jaan@ladu.example', role: 'admin' },
  { id: 'm3', name: 'Kai Lepik', email: 'kai@ladu.example', role: 'member' },
  { id: 'm4', name: 'Liis Kask', email: 'liis.kask.weekends@ladu.example', role: 'member' },
]
const roles = [
  { id: 'owner', label: 'Owner' },
  { id: 'admin', label: 'Admin' },
  { id: 'member', label: 'Member' },
]

/** A team page: the people, their roles, inviting more and the invites still open. */
export const TeamPage: Story = {
  args: { name: 'Shop' },
  render: () => (
    <div className="flex max-w-3xl flex-col gap-10">
      <SettingsSection id="members" title="People" description="Owners and admins can change roles.">
        <MemberList members={members} roles={roles} action="#" />
      </SettingsSection>
      <SettingsSection id="invite" title="Invite people">
        <InviteForm roles={roles.slice(1)} defaultRole="member" action="#" />
      </SettingsSection>
      <SettingsSection id="invites" title="Open invites">
        <InviteList
          action="#"
          invites={[
            { id: 'v1', email: 'toomas@ladu.example', role: 'Member', sent: '2027-03-10' },
            { id: 'v2', email: 'anu@ladu.example', role: 'Admin', sent: '2027-02-01', expired: true },
          ]}
        />
      </SettingsSection>
    </div>
  ),
}

/** What a member sees: the roles as words, no controls. */
export const TeamReadOnly: Story = {
  args: { name: 'Shop' },
  render: () => (
    <div className="max-w-3xl">
      <MemberList
        members={members.map((m) => ({ ...m, you: m.id === 'm3' }))}
        roles={roles}
        canEdit={false}
        action="#"
      />
    </div>
  ),
}
