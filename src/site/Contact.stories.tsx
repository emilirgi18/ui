import type { Meta, StoryObj } from '@storybook/react-vite'
import { Col, Grid } from '../foundations/Grid.js'
import { ButtonLink } from '../foundations/Button.js'
import { Mark } from '../foundations/Mark.js'
import { SearchField } from '../forms/SearchField.js'
import { ActionBand } from './ActionBand.js'
import { ContactDetails, type ContactWay } from './ContactDetails.js'
import { ContactForm } from './ContactForm.js'
import { FeatureGrid } from './FeatureGrid.js'
import { Hours } from './Hours.js'
import { NotFound } from './NotFound.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'
import { SignupForm } from './SignupForm.js'
import { SiteHeader } from './SiteHeader.js'

const meta = {
  title: 'Site/Contact and 404',
  component: Section,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Section>
export default meta
type Story = StoryObj<typeof meta>

// a story's form goes nowhere: its action keeps the visitor on the page
const stay = () => {}

const ways: ContactWay[] = [
  { id: 'email', label: 'Email', value: 'hello@kask.example', href: 'mailto:hello@kask.example' },
  { id: 'orders', label: 'Orders', value: 'orders@kask.example', href: 'mailto:orders@kask.example' },
  {
    id: 'visit',
    label: 'Workshop',
    value: 'Telliskivi, Tallinn',
    link: { label: 'Get directions', href: 'https://maps.example/telliskivi', external: true },
  },
]

const hours = (
  <Hours
    timeZone="Europe/Tallinn"
    week={{
      mon: [['09:00', '17:00']],
      tue: [['09:00', '17:00']],
      wed: [['09:00', '17:00']],
      thu: [['09:00', '17:00']],
      fri: [['09:00', '15:00']],
      sat: 'closed',
      sun: 'closed',
    }}
  />
)

/** The ways to reach the workshop beside a form that posts to the site. */
export const ContactPage: Story = {
  args: { children: null },
  render: () => (
    <Section>
      <SectionHead
        id="contact"
        title="Write to the workshop"
        intro="Orders, repairs and visits: we answer within two working days."
      />
      <Grid className="gap-y-12">
        <Col span={{ base: 12, lg: 5 }}>
          <ContactDetails ways={ways} hours={hours} />
        </Col>
        <Col span={{ base: 12, lg: 6 }} start={{ lg: 7 }}>
          <ContactForm action={stay} note="We answer within two working days." />
        </Col>
      </Grid>
    </Section>
  ),
}

/** The form as the site shows it again after a failed send: the message, an error under its field, the values kept. */
export const AfterAFailedSend: Story = {
  args: { children: null },
  parameters: { layout: 'padded', sideBySide: true },
  render: () => (
    <div className="flex max-w-2xl flex-col gap-16">
      <ContactForm
        action={stay}
        tone="danger"
        message="One field needs another look."
        errors={{ email: 'Use your full address, with its domain: ann@company.example.' }}
        defaultValues={{ name: 'Ann Kask', email: 'ann@company', message: 'Do you make boards in ash?' }}
      />
      <ContactForm action={stay} message="Thanks, we will write back within two working days." />
    </div>
  ),
}

/** A newsletter band: ActionBand with a SignupForm, on the surface and on the brand ground. */
export const NewsletterBand: Story = {
  args: { children: null },
  render: () => (
    <Section>
      <SectionHead id="news" title="New wood, twice a year" />
      <FeatureGrid
        layout="list"
        items={[
          { id: 'ash', title: 'Ash from Saaremaa', text: 'Pale, hard and light: the board for bread.' },
          { id: 'oak', title: 'Bog oak', text: 'Black right through, from a lake bed, a few boards a year.' },
          { id: 'birch', title: 'Curly birch', text: 'Figured grain for the small boards and the handles.' },
        ]}
      />
      <ActionBand
        id="news-band"
        className="mt-16"
        title="Hear about new wood first"
        line="One letter when a new wood comes in. Nothing else."
        actions={<SignupForm action={stay} labelHidden buttonLabel="Subscribe" />}
      />
      <ActionBand
        id="news-band-brand"
        ground="brand"
        className="mt-8"
        title="Hear about new wood first"
        line="One letter when a new wood comes in. Nothing else."
        actions={<SignupForm action={stay} labelHidden buttonLabel="Subscribe" />}
      />
    </Section>
  ),
}

/** The page for an address that leads nowhere, under the site's header. */
export const PageNotFound: Story = {
  args: { children: null },
  render: () => (
    <>
      <SiteHeader
        brand={{ name: 'Kask & Co', mark: <Mark>K</Mark>, href: '#top' }}
        items={[
          { label: 'Boards', href: '#boards' },
          { label: 'Workshop', href: '#workshop' },
          { label: 'Contact', href: '#contact' },
        ]}
        action={{ label: 'Order a board', href: '#order' }}
      />
      <main id="main">
        <NotFound
          title="We can’t find that page"
          lead="It may have moved, or the link may be old. The boards and the workshop are still here."
          actions={<ButtonLink href="#top">Go to the home page</ButtonLink>}
          search={
            <form role="search" action="#search" onSubmit={(e) => e.preventDefault()}>
              <SearchField
                name="q"
                aria-label="Search the site"
                placeholder="Search boards and care guides"
              />
            </form>
          }
          links={[
            { label: 'Boards', href: '#boards' },
            { label: 'Caring for a board', href: '#care' },
            { label: 'Visiting the workshop', href: '#workshop' },
            { label: 'Contact', href: '#contact' },
          ]}
        />
      </main>
    </>
  ),
}
