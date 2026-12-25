import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { IconTile } from '../foundations/IconTile.js'
import { Photo } from '../foundations/Photo.js'
import { TextLink } from '../foundations/TextLink.js'
import { AppFrame } from './AppFrame.js'
import { FeatureGrid } from './FeatureGrid.js'
import { FeatureRows } from './FeatureRows.js'
import { FigureBand } from './FigureBand.js'
import { Quote } from './Quote.js'
import { QuoteRow } from './QuoteRow.js'
import { Section } from './Section.js'
import { SectionHead, type SectionHeadProps } from './SectionHead.js'
import { Steps } from './Steps.js'

const meta = {
  title: 'Site/Feature sections and quotes',
  component: Section,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Section>
export default meta
type Story = StoryObj<typeof meta>

const hills = { src: 'demo/hills.svg', width: 1600, height: 900 }
const wordmark = <img src="demo/logo-wordmark.svg" alt="Nordhaus" width={120} height={32} />
/** The same wordmark inline, in currentColor: it follows the ink in both themes. */
const inkWordmark = (
  <svg viewBox="0 0 120 32" role="img" aria-label="Nordhaus">
    <title>Nordhaus</title>
    <rect x="0" y="4" width="24" height="24" rx="6" fill="#16a34a" />
    <rect x="32" y="9" width="84" height="6" rx="3" fill="currentColor" />
    <rect x="32" y="19" width="56" height="6" rx="3" fill="currentColor" opacity="0.55" />
  </svg>
)
const ring = <img src="demo/logo-ring.svg" alt="Kalda Bakery" width={32} height={32} />

function Frame({
  id,
  title,
  intro,
  align,
  screens,
  children,
}: {
  id: string
  title: string
  intro?: string
  align?: SectionHeadProps['align']
  screens?: 1 | 2
  children: ReactNode
}) {
  return (
    <Section id={id} aria-labelledby={`${id}-title`} screens={screens}>
      <SectionHead id={`${id}-title`} title={title} intro={intro} align={align} />
      {children}
    </Section>
  )
}

const tile = <IconTile src="demo/logo-ring.svg" />

/** FeatureGrid `layout="list"`: no card boxes, hairlines between the rows on phones. */
export const FeatureList: Story = {
  name: 'FeatureGrid, list',
  args: { children: null },
  render: () => (
    <Frame
      id="features"
      title="Everything an invoice needs"
      intro="Six things Komune does so you don’t have to."
    >
      <FeatureGrid
        layout="list"
        items={[
          {
            id: 'send',
            icon: tile,
            title: 'Send from your address',
            text: 'Clients see your name, not ours.',
          },
          {
            id: 'remind',
            icon: tile,
            title: 'Reminders that stop',
            text: 'They end the day the money lands.',
          },
          {
            id: 'bank',
            icon: tile,
            title: 'Read from the bank',
            text: 'Payments matched to invoices each night.',
          },
          { id: 'vat', icon: tile, title: 'VAT worked out', text: 'Per line, per country, on every PDF.' },
          {
            id: 'export',
            icon: tile,
            title: 'Your accountant’s format',
            text: 'One file at the month’s end.',
            href: '#export',
          },
          {
            id: 'team',
            icon: tile,
            title: 'Approvals for the team',
            text: 'Nothing goes out before a second look.',
          },
        ]}
      />
    </Frame>
  ),
}

const ledger = (
  <AppFrame url="app.komune.example/invoices">
    <div className="grid h-full content-start gap-2 bg-bg p-4 text-small">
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

/** FeatureRows: a picture beside the words, switching sides each row; three rows on two screens. */
export const Rows: Story = {
  name: 'FeatureRows',
  args: { children: null },
  render: () => (
    <Frame id="rows" title="From the first invoice to the last reminder" screens={2}>
      <FeatureRows
        items={[
          {
            id: 'send',
            title: 'Send it in ten minutes',
            text: 'Pick the client, add the lines, and Komune writes the PDF, the VAT and the due date.',
            visual: <Photo {...hills} alt="Low hills under an evening sun" frameClassName="size-full" />,
            action: (
              <TextLink href="#send" arrow>
                How sending works
              </TextLink>
            ),
          },
          {
            id: 'match',
            title: 'Payments matched overnight',
            text: 'The bank feed reads what arrived and marks each invoice paid, part-paid or late.',
            visual: ledger,
          },
          {
            id: 'remind',
            title: 'Reminders you never write',
            text: 'Three polite emails at the days you choose, stopped the moment the money lands.',
            visual: <Photo {...hills} alt="The same hills at dusk" frameClassName="size-full" />,
            action: (
              <TextLink href="#remind" arrow>
                See the reminder emails
              </TextLink>
            ),
          },
        ]}
      />
    </Frame>
  ),
}

/** SectionHead `align="centre"` over Steps `variant="line"`. */
export const StepsJoined: Story = {
  name: 'Steps joined by a line, centred head',
  args: { children: null },
  render: () => (
    <Frame
      id="how"
      title="Four steps to the first invoice"
      intro="Most teams are done before lunch."
      align="centre"
    >
      <Steps
        variant="line"
        items={[
          { id: '1', title: 'Connect the bank', text: 'Read-only access, through your bank’s own page.' },
          { id: '2', title: 'Bring your clients', text: 'From a spreadsheet or the old tool.' },
          { id: '3', title: 'Set your reminders', text: 'Three emails, at the days you choose.' },
          { id: '4', title: 'Send the first invoice', text: 'From your own address, with your logo.' },
        ]}
      />
    </Frame>
  ),
}

/** FigureBand: real figures, each one sourced. */
export const Figures: Story = {
  name: 'FigureBand',
  args: { children: null },
  render: () => (
    <Frame
      id="figures"
      title="A year of invoices"
      intro="Counted from Komune’s own ledger, January to December."
    >
      <FigureBand
        items={[
          { id: 'teams', value: '2,140', label: 'teams sending invoices' },
          { id: 'sent', value: '318k', label: 'invoices sent' },
          { id: 'days', value: '11 days', label: 'average time to be paid' },
          { id: 'late', value: '−42%', label: 'late payments after reminders' },
        ]}
      />
    </Frame>
  ),
}

/** Quote `variant="pull"` with the company's logo and a figure under the name. */
export const PullQuote: Story = {
  name: 'Quote, pull',
  args: { children: null },
  render: () => (
    <Frame id="pull" title="From a customer" align="centre">
      <Quote
        variant="pull"
        text="We send invoices in ten minutes instead of an afternoon."
        name="Mari Tamm"
        role="Finance lead"
        logo={inkWordmark}
        figure={{ value: '−80%', label: 'time spent on invoicing' }}
      />
    </Frame>
  ),
}

/** Quote with a portrait and the company's logo beside the name. */
export const QuoteWithLogo: Story = {
  name: 'Quote with a logo',
  args: { children: null },
  render: () => (
    <Frame id="quote" title="From a customer">
      <Quote
        text="The reminders do the chasing; I haven’t written a ‘just checking in’ email since March."
        name="Mari Tamm"
        role="Finance lead, Nordhaus"
        photo={{ ...hills, alt: 'Mari Tamm' }}
        logo={inkWordmark}
      />
    </Frame>
  ),
}

/** QuoteRow: three cards, a portrait or a logo each. */
export const Quotes: Story = {
  name: 'QuoteRow',
  args: { children: null },
  render: () => (
    <Frame id="quotes" title="Three teams, three trades">
      <QuoteRow
        items={[
          {
            id: 'mari',
            text: 'We send invoices in ten minutes instead of an afternoon.',
            name: 'Mari Tamm',
            role: 'Finance lead, Nordhaus',
            photo: { ...hills, alt: 'Mari Tamm' },
          },
          {
            id: 'eva',
            text: 'The bakery’s wholesale orders bill themselves at the end of each week.',
            name: 'Eva Saar',
            role: 'Owner, Kalda Bakery',
            logo: ring,
          },
          {
            id: 'jaan',
            text: 'Our accountant gets one file on the first of the month and asks nothing.',
            name: 'Jaan Mets',
            role: 'Partner, Saar & Co',
            photo: { ...hills, alt: 'Jaan Mets' },
            logo: wordmark,
          },
        ]}
      />
    </Frame>
  ),
}
