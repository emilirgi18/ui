import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchField } from '../forms/SearchField.js'
import { HelpHome, type HelpTopic } from './HelpHome.js'

const meta = {
  title: 'Site/Help centre',
  component: HelpHome,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof HelpHome>
export default meta
type Story = StoryObj<typeof meta>

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const topics: HelpTopic[] = [
  {
    id: 'classes',
    title: 'Booking a class',
    href: '#classes',
    description: 'Times, places, moving or cancelling a class.',
    count: 14,
    icon: icon('M4 7h16M4 7v12h16V7M4 7l2-3h12l2 3M9 12h6'),
  },
  {
    id: 'shop',
    title: 'Orders and delivery',
    href: '#shop',
    description: 'Where your order is, delivery times, returns.',
    count: 9,
    icon: icon('M3 7h13v10H3zM16 10h3l2 3v4h-5M7 19a2 2 0 1 0 0-.01M18 19a2 2 0 1 0 0-.01'),
  },
  {
    id: 'pay',
    title: 'Paying',
    href: '#pay',
    description: 'Cards, gift cards and invoices for companies.',
    count: 6,
    icon: icon('M3 6h18v12H3zM3 10h18M7 15h4'),
  },
  {
    id: 'kiln',
    title: 'Firing your pieces',
    href: '#kiln',
    description: 'When your work is ready, glazes, and collecting it.',
    count: 1,
    icon: icon('M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-4 2-6 5-10Z'),
  },
  {
    id: 'account',
    title: 'Your account',
    href: '#account',
    description: 'Signing in, your details and your data.',
    count: 7,
    icon: icon('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c1.5-4 4.5-6 8-6s6.5 2 8 6'),
  },
  { id: 'gifts', title: 'Gift cards', href: '#gifts', description: 'Buying, using and checking a balance.' },
]

const search = (
  <form role="search" action="#search" method="get" aria-label="Help articles">
    <SearchField name="q" aria-label="Search help articles" placeholder="Search help articles" />
  </form>
)

/** A help centre’s first page: search, topics as cards, the most read articles and a way to a person. */
export const Home: Story = {
  args: {
    title: 'How can we help?',
    intro: 'Answers about classes, the shop and your account at Savi Studio.',
    search,
    topics,
    popular: [
      { title: 'Can I move my class to another day?', href: '#move' },
      { title: 'When will my fired pieces be ready?', href: '#ready' },
      { title: 'How do I use a gift card in the shop?', href: '#gift' },
      { title: 'What should I wear to a wheel class?', href: '#wear' },
    ],
    contact: (
      <p>
        <span className="font-medium">Still stuck?</span> Write to{' '}
        <a className="underline underline-offset-4" href="mailto:help@savi.example">
          help@savi.example
        </a>{' '}
        and we answer within a working day.
      </p>
    ),
  },
  render: (args) => (
    <main id="main" className="wrap py-16">
      <HelpHome {...args} />
    </main>
  ),
}

/** Long titles and descriptions, no icons, no popular list: the cards keep one height per row. */
export const LongWords: Story = {
  args: {
    title: 'Hilfe und häufige Fragen zu Kursen, Bestellungen und Ihrem Kundenkonto',
    titleLevel: 1,
    locale: 'de-DE',
    labels: { topics: 'Themen', count: { one: '{count} Artikel', other: '{count} Artikel' } },
    topics: topics.map((t) => ({
      ...t,
      icon: undefined,
      title: `${t.title}: Fragen und Antworten`,
      description: `${t.description} Alles, was Sie vor dem ersten Besuch wissen sollten.`,
    })),
  },
  render: (args) => (
    <main id="main" className="wrap py-16">
      <HelpHome {...args} />
    </main>
  ),
}
