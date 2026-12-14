import type { Meta, StoryObj } from '@storybook/react-vite'
import { DescriptionList } from '../data/DescriptionList.js'
import { useState, type ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import { ButtonRow } from '../foundations/ButtonRow.js'
import { CheckIcon, PanelIcon, PlusIcon, SearchIcon } from '../lib/icons.js'
import { Mark } from '../foundations/Mark.js'
import { Heading } from '../foundations/Typography.js'
import { AnnouncementBar } from './AnnouncementBar.js'
import { Closing } from './Closing.js'
import { MediaCard } from './MediaCard.js'
import { PhotoHero } from './PhotoHero.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'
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

/** A small square mark for a menu card. */
function Glyph({ icon }: { icon: ReactNode }) {
  return <span className="grid size-10 place-items-center rounded-control bg-surface-2 text-ink">{icon}</span>
}

/** A menu whose links show as cards (icon, title, one line), beside a column of plain links. */
const withCards: NavItem[] = [
  {
    label: 'Workshop',
    href: '#workshop',
    menu: {
      columns: [
        {
          title: 'Visit',
          links: [
            { label: 'Opening hours', href: '#hours' },
            { label: 'Getting here', href: '#directions' },
          ],
        },
      ],
      cards: [
        {
          title: 'Saturday classes',
          description: 'Six people, one board each, four hours.',
          href: '#classes',
          icon: <Glyph icon={<PanelIcon className="size-5" />} />,
        },
        {
          title: 'Repairs',
          description: 'We re-oil and flatten any board we made.',
          href: '#repairs',
          icon: <Glyph icon={<CheckIcon className="size-5" />} />,
        },
        {
          title: 'Gift cards',
          description: 'Any amount, sent by email.',
          href: '#gifts',
          icon: <Glyph icon={<PlusIcon className="size-5" />} />,
        },
        {
          title: 'Trade orders',
          description: 'Restaurants and shops, from ten boards.',
          href: '#trade',
          icon: <Glyph icon={<SearchIcon className="size-5" />} />,
        },
      ],
    },
  },
  ...items.filter((item) => item.href !== '#workshop'),
]

function OverPhotoPage() {
  const [bar, setBar] = useState(true)
  return (
    <>
      <SiteHeader over brand={brand} items={withCards} action={{ label: 'Book a visit', href: '#visit' }} />
      {bar ? (
        <AnnouncementBar link={{ label: 'See the dates', href: '#classes' }} onDismiss={() => setBar(false)}>
          Winter classes open on 10 January.
        </AnnouncementBar>
      ) : null}
      <main id="main">
        <PhotoHero
          title="Oak boards, made to last a kitchen"
          lead="Cut, oiled and signed by hand in Lisbon; ready in five days."
          photo={{ ...hills, alt: 'Low hills under an evening sun' }}
          actions={
            <ButtonRow>
              <ButtonLink href="#boards" arrow>
                See the boards
              </ButtonLink>
            </ButtonRow>
          }
        />
        <Section id="boards" aria-labelledby="boards-title">
          <SectionHead
            id="boards-title"
            title="Three woods, four shapes"
            intro="Every board is made to order."
          />
        </Section>
      </main>
      <SiteFooter {...directory} />
    </>
  )
}

/**
 * SiteHeader `over` with an AnnouncementBar above it and a menu of cards: see-through over the photo
 * from 1024px, solid once the hero has passed or a menu is open.
 */
export const HeaderOverPhoto: Story = {
  name: 'Header over the photo, with a bar and menu cards',
  args: directory,
  render: () => <OverPhotoPage />,
}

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
