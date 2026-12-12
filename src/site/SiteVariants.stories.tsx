import type { Meta, StoryObj } from '@storybook/react-vite'
import { DescriptionList } from '../data/DescriptionList.js'
import { Mark } from '../foundations/Mark.js'
import { Heading } from '../foundations/Typography.js'
import { Closing } from './Closing.js'
import { MediaCard } from './MediaCard.js'
import { Section } from './Section.js'
import { SiteFooter, type SiteFooterProps } from './SiteFooter.js'
import { SiteHeader, type NavItem } from './SiteHeader.js'

const meta = {
  title: 'Site/Header and footer variants',
  component: SiteFooter,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof SiteFooter>
export default meta
type Story = StoryObj<typeof meta>

const hills = { src: 'demo/hills.svg', width: 1600, height: 900 }
const items: NavItem[] = [
  {
    label: 'Boards',
    href: '#boards',
    menu: {
      columns: [
        {
          title: 'By wood',
          links: [
            { label: 'Oak', href: '#oak' },
            { label: 'Walnut', href: '#walnut' },
          ],
        },
        {
          title: 'By use',
          links: [
            { label: 'Bread', href: '#bread' },
            { label: 'Serving', href: '#serving' },
          ],
        },
      ],
      feature: (
        <MediaCard
          href="#new"
          title="The long board"
          line="Two metres of oak"
          photo={{ ...hills, alt: '' }}
        />
      ),
    },
  },
  { label: 'Workshop', href: '#workshop' },
  { label: 'Visit', href: '#visit' },
]
const brand = { name: 'Oakline', mark: <Mark>O</Mark>, href: '#top' }
const directory: SiteFooterProps = {
  brand,
  lede: 'Boards made in Lisbon since 2014.',
  columns: [
    {
      title: 'Shop',
      links: [
        { label: 'Boards', href: '#boards' },
        { label: 'Care', href: '#care' },
      ],
    },
    {
      title: 'Studio',
      links: [
        { label: 'Workshop', href: '#workshop' },
        { label: 'Visit', href: '#visit' },
      ],
    },
  ],
  copyright: '© 2026 Oakline',
  legal: 'Privacy · Terms',
}
const hours = (
  <DescriptionList
    items={[
      { term: 'Tue–Fri', details: '10:00–18:00' },
      { term: 'Sat', details: '10:00–14:00' },
    ]}
  />
)

export const SplitHeaderWithMenu: Story = {
  args: directory,
  render: () => (
    <>
      <SiteHeader
        brand={brand}
        items={items}
        variant="split"
        action={{ label: 'Book a visit', href: '#visit' }}
      />
      <main id="main">
        <Section id="boards" aria-labelledby="boards-title" className="hero">
          <Heading level={1} id="boards-title">
            Oak boards, made to last a kitchen
          </Heading>
        </Section>
      </main>
      <SiteFooter {...directory} />
    </>
  ),
}

export const FooterDark: Story = { args: { ...directory, variant: 'dark' } }

export const FooterVisit: Story = {
  args: {
    ...directory,
    variant: 'visit',
    visit: {
      address: 'Rua das Flores, Chiado',
      directions: { label: 'Get directions', href: 'https://maps.example/oakline' },
      hours,
    },
  },
}

export const ClosingDark: Story = {
  args: directory,
  render: () => (
    <Closing
      title="Come and see the workshop"
      action={{ label: 'Book a visit', href: '#visit' }}
      footerVariant="dark"
      {...directory}
    />
  ),
}
