import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ReactNode } from 'react'
import { IconTile } from '../foundations/IconTile.js'
import { Photo } from '../foundations/Photo.js'
import { SegmentedControl } from '../forms/SegmentedControl.js'
import { AppFrame } from './AppFrame.js'
import { ComparisonTable } from './ComparisonTable.js'
import { FAQ } from './FAQ.js'
import { FeatureGrid } from './FeatureGrid.js'
import { Hours } from './Hours.js'
import { LogoRow } from './LogoRow.js'
import { PeopleRow } from './PeopleRow.js'
import { PhotoBand } from './PhotoBand.js'
import { PhotoPair } from './PhotoPair.js'
import { Pricing, type PricingPlan } from './Pricing.js'
import { Quote } from './Quote.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'
import { Steps } from './Steps.js'

const meta = {
  title: 'Site/Blocks',
  component: Section,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Section>
export default meta
type Story = StoryObj<typeof meta>

const hills = { src: 'demo/hills.svg', width: 1600, height: 900 }

function Frame({
  id,
  title,
  intro,
  screens,
  children,
}: {
  id: string
  title: string
  intro?: string
  screens?: 1 | 2
  children: ReactNode
}) {
  return (
    <Section id={id} aria-labelledby={`${id}-title`} screens={screens}>
      <SectionHead id={`${id}-title`} title={title} intro={intro} />
      {children}
    </Section>
  )
}

const ledger = (
  <AppFrame url="app.komune.example/invoices">
    <div className="grid gap-2 bg-bg p-4 text-small">
      {[
        'INV-1041 · Nordhaus · €1,200.00',
        'INV-1042 · Kalda Bakery · €340.50',
        'INV-1043 · Saar & Co · €2,860.00',
      ].map((row) => (
        <div key={row} className="rounded-control border border-line bg-surface px-3 py-2 text-ink">
          {row}
        </div>
      ))}
    </div>
  </AppFrame>
)

export const Features: Story = {
  args: { children: null },
  render: () => (
    <>
      <Frame id="features" title="What Komune does" intro="Invoices out, money in, books closed.">
        <FeatureGrid
          layout="bento"
          items={[
            {
              id: 'recurring',
              title: 'Recurring invoices',
              text: 'Set the day once; it goes out on time.',
              visual: ledger,
            },
            {
              id: 'reminders',
              title: 'Reminders',
              text: 'Polite at three days, firm at ten.',
              icon: <IconTile src="demo/logo-ring.svg" />,
              href: '#reminders',
            },
            {
              id: 'bank',
              title: 'Bank feeds',
              text: 'Payments match their invoice by themselves.',
              icon: <IconTile src="demo/logo-ring.svg" />,
            },
            { id: 'export', title: 'Exports', text: 'CSV and PDF for the accountant.' },
            { id: 'teams', title: 'Ten seats', text: 'Each with their own rights.' },
          ]}
        />
      </Frame>
      <Frame id="grid" title="Every plan includes">
        <FeatureGrid
          items={[
            {
              id: 'a',
              title: 'Your logo on invoices',
              text: 'And your colours.',
              icon: <IconTile src="demo/logo-ring.svg" />,
            },
            {
              id: 'b',
              title: 'Euro and 30 currencies',
              text: 'Rates from the central bank.',
              icon: <IconTile src="demo/logo-ring.svg" />,
            },
            {
              id: 'c',
              title: 'E-invoices',
              text: 'Sent to the buyer’s system.',
              icon: <IconTile src="demo/logo-ring.svg" />,
            },
          ]}
        />
      </Frame>
    </>
  ),
}

export const LogosAndSteps: Story = {
  args: { children: null },
  render: () => (
    <Frame id="how" title="How it starts" screens={1}>
      <div className="flex flex-col gap-16">
        <Steps
          items={[
            { id: '1', title: 'Connect the bank', text: 'Read-only access, through your bank’s own page.' },
            { id: '2', title: 'Bring your clients', text: 'From a spreadsheet or the old tool.' },
            { id: '3', title: 'Send the first invoice', text: 'Most teams do it in ten minutes.' },
          ]}
        />
        <LogoRow
          label="Teams that run on Komune"
          logos={['Nordhaus', 'Kalda', 'Saar & Co', 'Tamm Studio'].map((name, i) => ({
            name,
            logo: i % 2 ? 'demo/logo-ring.svg' : 'demo/logo-wordmark.svg',
          }))}
        />
      </div>
    </Frame>
  ),
}

const monthly: PricingPlan[] = [
  {
    id: 'solo',
    name: 'Solo',
    price: '€0',
    period: 'for one person',
    description: 'Up to five invoices a month.',
    features: ['One user', 'PDF invoices', 'Bank feed'],
    action: { label: 'Start free', href: '#signup' },
  },
  {
    id: 'team',
    name: 'Team',
    price: '€12',
    period: 'per user a month',
    description: 'For a small office.',
    features: ['Ten users', 'Recurring invoices', 'Reminders', 'E-invoices'],
    action: { label: 'Start a free trial', href: '#signup-team' },
    highlight: 'Most teams pick this',
  },
  {
    id: 'business',
    name: 'Business',
    price: '€29',
    period: 'per user a month',
    description: 'Several companies, one login.',
    features: ['Unlimited users', 'Several companies', 'Audit log'],
    action: { label: 'Talk to sales', href: '#sales' },
  },
]
const yearly = monthly.map((p) => ({
  ...p,
  price: p.price === '€12' ? '€10' : p.price === '€29' ? '€24' : p.price,
}))

function PricingDemo() {
  const [period, setPeriod] = useState<string>('monthly')
  return (
    <Frame id="pricing" title="Pricing" screens={2}>
      <div className="flex flex-col gap-8">
        <SegmentedControl
          aria-label="Billing period"
          selectedKey={period}
          onSelectionChange={(key) => setPeriod(String(key))}
          items={[
            { id: 'monthly', label: 'Monthly' },
            { id: 'yearly', label: 'Yearly' },
          ]}
        />
        <Pricing
          plans={period === 'yearly' ? yearly : monthly}
          note="Prices without VAT. Cancel any month."
        />
        <ComparisonTable
          caption="Compare the plans"
          plans={['Solo', 'Team', 'Business']}
          highlight={1}
          groups={[
            {
              id: 'invoicing',
              title: 'Invoicing',
              rows: [
                { feature: 'Invoices a month', values: ['5', 'Unlimited', 'Unlimited'] },
                { feature: 'Recurring invoices', values: [false, true, true] },
                { feature: 'Reminders', values: [false, true, true] },
              ],
            },
            {
              id: 'team',
              title: 'Team',
              rows: [
                { feature: 'Users', values: ['1', '10', 'Unlimited'] },
                { feature: 'Audit log', values: [false, false, true] },
              ],
            },
          ]}
        />
      </div>
    </Frame>
  )
}

export const PricingStory: Story = {
  name: 'Pricing',
  args: { children: null },
  render: () => <PricingDemo />,
}

export const People: Story = {
  args: { children: null },
  render: () => (
    <>
      <Frame id="quote" title="From a customer">
        <Quote
          text="We send invoices in ten minutes instead of an afternoon, and the reminders do the chasing."
          name="Mari Tamm"
          role="Finance lead, Nordhaus"
          photo={{ ...hills, alt: 'Mari Tamm' }}
          figure={{ value: '−80%', label: 'time spent on invoicing' }}
        />
      </Frame>
      <Frame id="team" title="The people behind it">
        <PeopleRow
          people={['Kai Lepp', 'Eva Saar', 'Jaan Mets', 'Liis Kask'].map((name, i) => ({
            id: name,
            name,
            role: ['Engineer', 'Design', 'Support', 'Founder'][i],
            photo: { ...hills, alt: '' },
            href: i === 3 ? '#liis' : undefined,
          }))}
        />
      </Frame>
    </>
  ),
}

export const Photos: Story = {
  args: { children: null },
  render: () => (
    <>
      <Frame id="pair" title="The workshop">
        <PhotoPair
          split="wide-left"
          photos={[
            { ...hills, alt: 'The bench by the window' },
            { ...hills, alt: 'A chair half sanded', position: '80% 50%' },
          ]}
        />
      </Frame>
      <Frame id="band" title="Where we work">
        <PhotoBand photo={{ ...hills, alt: 'Low hills under an evening sun', phonePosition: '72% 50%' }} />
      </Frame>
      <Frame id="frame" title="The invoice list">
        <div className="max-w-3xl">
          <AppFrame url="app.komune.example/invoices">
            <Photo {...hills} alt="The invoice list, three open invoices" />
          </AppFrame>
        </div>
      </Frame>
    </>
  ),
}

export const HoursAndFAQ: Story = {
  args: { children: null },
  render: () => (
    <>
      <Frame id="visit" title="Opening hours">
        <div className="max-w-md">
          <Hours
            timeZone="Europe/Tallinn"
            week={{
              mon: [['08:00', '18:00']],
              tue: [['08:00', '18:00']],
              wed: [['08:00', '18:00']],
              thu: [['08:00', '18:00']],
              fri: [
                ['08:00', '12:00'],
                ['18:00', '02:00'],
              ],
              sat: [['10:00', '16:00']],
              sun: 'closed',
            }}
            special={[
              { date: '2026-12-24', hours: [['08:00', '14:00']], label: 'Christmas Eve' },
              { date: '2026-12-25', hours: 'closed', label: 'Christmas Day' },
            ]}
          />
        </div>
      </Frame>
      <Frame id="faq" title="Questions" screens={2}>
        <FAQ
          items={[
            {
              id: 'refunds',
              question: 'Can I get a refund?',
              answer: (
                <p>
                  Yes, within 30 days of paying, for any reason. Write to us and it is back on the card in a
                  week.
                </p>
              ),
            },
            {
              id: 'export',
              question: 'Can I take my data with me?',
              answer: (
                <p>
                  Every invoice, client and payment exports as CSV, and every invoice as PDF, at any time.
                </p>
              ),
            },
            {
              id: 'vat',
              question: 'Do prices include VAT?',
              answer: (
                <>
                  <p>No. VAT is added at the rate of your country.</p>
                  <p>Companies with a VAT number in the EU pay none.</p>
                </>
              ),
            },
          ]}
        />
      </Frame>
    </>
  ),
}
