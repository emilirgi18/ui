import type { Meta, StoryObj } from '@storybook/react-vite'
import { cardClasses } from '../data/Card.js'
import { ButtonLink } from '../foundations/Button.js'
import { Heading } from '../foundations/Typography.js'
import { FAQ, type FAQItem } from './FAQ.js'
import { Pricing, type PricingPlan } from './Pricing.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'

const meta = {
  title: 'Site/Pricing and FAQ',
  component: Pricing,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Pricing>
export default meta
type Story = StoryObj<typeof meta>

const plans: PricingPlan[] = [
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
    yearly: { price: '€120', period: 'per user a year', href: '#signup-team-year' },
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
    yearly: { price: '€290', period: 'per user a year' },
    description: 'Several companies, one login.',
    features: ['Unlimited users', 'Several companies', 'Audit log'],
    action: { label: 'Talk to sales', href: '#sales' },
  },
]

const billing = { note: 'Two months free' }

export const MonthlyAndYearly: Story = {
  args: { id: 'plans', billing, plans, note: 'Prices without VAT. Cancel any month.' },
  render: (args) => (
    <Section screens={2}>
      <SectionHead id="pricing" title="One price per person, no setup fee" />
      <Pricing {...args} />
    </Section>
  ),
}

export const OnePlan: Story = {
  args: {
    id: 'one-plan',
    billing,
    plans: [
      {
        id: 'studio',
        name: 'Studio',
        price: '€9',
        period: 'a month',
        yearly: { price: '€90', period: 'a year', href: '#join-year' },
        description: 'Everything in the app, for one studio and its clients.',
        features: [
          'Unlimited clients',
          'Invoices and quotes',
          'Recurring invoices',
          'Reminders',
          'Bank feed',
          'E-invoices',
          'Exports to your accountant',
          'Email support',
        ],
        action: { label: 'Start a free month', href: '#join' },
      },
    ],
    note: 'Prices without VAT.',
  },
  render: (args) => (
    <Section>
      <SectionHead id="one-plan-head" title="One plan with everything in it" />
      <Pricing {...args} />
    </Section>
  ),
}

const questions: FAQItem[] = [
  {
    id: 'refunds',
    question: 'Can I get a refund?',
    answer: (
      <p>Yes, within 30 days of paying, for any reason. Write to us and it is back on the card in a week.</p>
    ),
  },
  {
    id: 'export',
    question: 'Can I take my data with me?',
    answer: <p>Every invoice, client and payment exports as CSV, and every invoice as PDF, at any time.</p>,
  },
  {
    id: 'users',
    question: 'Who counts as a user?',
    answer: <p>Anyone who signs in. Your accountant and your clients don't count.</p>,
  },
  {
    id: 'switch',
    question: 'Can I change plans later?',
    answer: <p>Any day. Moving up starts at once; moving down starts with your next bill.</p>,
  },
  {
    id: 'vat',
    question: 'Do the prices include VAT?',
    answer: <p>No. VAT is added at your country's rate when you pay.</p>,
  },
  {
    id: 'cancel',
    question: 'How do I cancel?',
    answer: <p>In Settings, under Plan. The account stays open, read-only, for a year.</p>,
  },
]

const more: FAQItem[] = [
  {
    id: 'trial',
    question: 'What happens when the trial ends?',
    answer: <p>Nothing is charged until you choose a plan. Without one the account turns read-only.</p>,
  },
  {
    id: 'invoice',
    question: 'Do I get an invoice for the subscription?',
    answer: <p>Yes, every month or year, in Settings under Billing, and by email.</p>,
  },
  {
    id: 'card',
    question: 'Which cards do you take?',
    answer: <p>Visa, Mastercard and American Express; a bank transfer on the yearly plans.</p>,
  },
  {
    id: 'discount',
    question: 'Are there prices for charities?',
    answer: (
      <p>Half price on every plan for registered charities and schools. Write to us with the number.</p>
    ),
  },
]

export const QuestionsInColumns: Story = {
  args: { id: 'faq-columns', plans },
  render: () => (
    <Section>
      <SectionHead id="faq-columns-head" title="Questions about paying" />
      <FAQ layout="columns" items={[...questions, ...more]} />
    </Section>
  ),
}

export const QuestionsBesideABox: Story = {
  args: { id: 'faq-aside', plans },
  render: () => (
    <Section screens={2}>
      <SectionHead id="faq-aside-head" title="Questions about paying" />
      <FAQ
        items={[...questions, ...more]}
        aside={
          <div className={cardClasses('outline', 'lg')}>
            <div className="flex flex-col gap-4">
              <Heading level={3} size="card">
                Still have a question?
              </Heading>
              <p className="text-body text-muted">We answer within a working day.</p>
              <ButtonLink href="#contact" variant="secondary" className="w-full">
                Write to us
              </ButtonLink>
            </div>
          </div>
        }
      />
    </Section>
  ),
}
