import type { Meta, StoryObj } from '@storybook/react-vite'
import { Fragment } from 'react'
import { Col, Grid } from '../foundations/Grid.js'
import { ButtonLink } from '../foundations/Button.js'
import { Mark } from '../foundations/Mark.js'
import { ActionBar } from './ActionBar.js'
import { AnnouncementBar } from './AnnouncementBar.js'
import { CookieBar } from './CookieBar.js'
import { OnThisPage, type OnThisPageItem } from './OnThisPage.js'
import { Prose } from './Prose.js'
import { SiteHeader } from './SiteHeader.js'

const meta = {
  title: 'Site/Legal and help',
  component: OnThisPage,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof OnThisPage>
export default meta
type Story = StoryObj<typeof meta>

// a story's form goes nowhere: its action keeps the visitor on the page
const stay = () => {}

const sections: (OnThisPageItem & { text: string[] })[] = [
  {
    id: 'who-we-are',
    label: 'Who we are',
    text: [
      'Kask & Co makes cutting boards in a workshop in Tartu. This page says what we keep about you when you order, write to us or read this site, and why.',
      'We keep as little as we can, for as short a time as the law allows.',
    ],
  },
  {
    id: 'what-we-keep',
    label: 'What we keep',
    text: [
      'When you order: your name, the address we send the board to, your email address and what you bought.',
      'When you write to us: your name, your email address and your message.',
      'When you read this site: nothing that names you. We count visits only if you accept cookies.',
    ],
  },
  {
    id: 'orders',
    label: 'Orders',
    level: 3,
    text: ['We keep an order for seven years, because the tax office asks us to.'],
  },
  {
    id: 'messages',
    label: 'Messages',
    level: 3,
    text: ['We keep a message for one year after our last reply, then delete it.'],
  },
  {
    id: 'cookies',
    label: 'Cookies',
    text: [
      'One cookie remembers your choice in the cookie bar. If you accept, a second one counts visits; it holds a random number, not your name.',
      'You can change your choice at any time from the link at the bottom of every page.',
    ],
  },
  {
    id: 'who-sees-it',
    label: 'Who sees it',
    text: [
      'The carrier sees your name and address. Our payment provider sees what it needs to take the payment. Nobody else sees anything, and we sell nothing to anyone.',
    ],
  },
  {
    id: 'your-rights',
    label: 'Your rights',
    text: [
      'You can ask what we keep about you, ask us to correct it, or ask us to delete it. Write to privacy@kask.example and we answer within a month.',
    ],
  },
  {
    id: 'changes',
    label: 'Changes to this page',
    text: [
      'When this page changes, the date at the top changes. If the change matters, we write to everyone with an order in the last year.',
    ],
  },
]

const items = sections.map(({ id, label, level }) => ({ id, label, level }))

const header = (
  <SiteHeader
    brand={{ name: 'Kask & Co', mark: <Mark>K</Mark>, href: '#top' }}
    items={[
      { label: 'Boards', href: '#boards' },
      { label: 'Workshop', href: '#workshop' },
      { label: 'Contact', href: '#contact' },
    ]}
    action={{ label: 'Order a board', href: '#order' }}
  />
)

function PrivacyBody({ args }: { args: Story['args'] }) {
  return (
    <>
      <main id="main" className="pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))] pb-24">
        <div className="wrap">
          {/* the heading on the reading column's line, the text in the middle columns, "On this page"
              beside it: no gap opens between them on a wide screen */}
          <Grid>
            <Col span={{ base: 12, lg: 7, xl: 6 }} start={{ lg: 3, xl: 4 }}>
              <h1 className="text-h1 tracking-display-xl text-balance text-ink">Privacy</h1>
              <p className="mt-4 text-body text-muted">Updated 1 December 2026</p>
            </Col>
          </Grid>
          <Grid className="mt-12">
            <Col span={{ base: 12, lg: 3 }} start={{ lg: 10 }} className="lg:row-start-1">
              <OnThisPage {...args} items={args?.items ?? items} />
            </Col>
            <Col
              span={{ base: 12, lg: 7, xl: 6 }}
              start={{ lg: 3, xl: 4 }}
              className="max-lg:mt-8 lg:row-start-1"
            >
              <Prose>
                {sections.map(({ id, label, level, text }) => {
                  const Heading = level === 3 ? 'h3' : 'h2'
                  return (
                    <Fragment key={id}>
                      <Heading id={id}>{label}</Heading>
                      {text.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </Fragment>
                  )
                })}
              </Prose>
            </Col>
          </Grid>
        </div>
      </main>
      <ActionBar>
        <ButtonLink href="#order">Order a board</ButtonLink>
      </ActionBar>
      <CookieBar action={stay} policy={{ label: 'Cookie policy', href: '#cookies' }}>
        We use one cookie to count visits, if you accept. Nothing else, and never to show you ads.
      </CookieBar>
    </>
  )
}

/**
 * A privacy page: the text on eight columns, "On this page" beside it from 1024px (folded above the
 * text below that), the cookie bar last. The phone's action bar waits while the cookie bar shows.
 */
export const PrivacyPage: Story = {
  args: { items },
  render: (args) => (
    <>
      {header}
      <PrivacyBody args={args} />
    </>
  ),
}

/** Under an announcement bar: the column sticks below it, and a jump lands below it. */
export const WithAnnouncement: Story = {
  args: { items, label: 'Contents' },
  render: (args) => (
    <>
      {header}
      <AnnouncementBar link={{ label: 'See the new terms', href: '#changes' }}>
        Our terms change on 1 January.
      </AnnouncementBar>
      <PrivacyBody args={args} />
    </>
  ),
}
