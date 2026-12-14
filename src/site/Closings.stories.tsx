import type { Meta, StoryObj } from '@storybook/react-vite'
import { ButtonLink } from '../foundations/Button.js'
import { ButtonRow } from '../foundations/ButtonRow.js'
import { Mark } from '../foundations/Mark.js'
import { ActionBand } from './ActionBand.js'
import { Closing, type ClosingProps } from './Closing.js'
import { FeatureGrid } from './FeatureGrid.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'
import { SignupForm } from './SignupForm.js'
import { SiteFooter } from './SiteFooter.js'
import { Steps } from './Steps.js'

const meta = {
  title: 'Site/Closings',
  component: Closing,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Closing>
export default meta
type Story = StoryObj<typeof meta>

const hills = { src: 'demo/hills.svg', width: 1600, height: 900 }
const brand = { name: 'Oakline', mark: <Mark>O</Mark>, href: '#top' }
const stay = () => {}
const directory = {
  brand,
  lede: 'Boards made in Lisbon since 2014.',
  columns: [
    {
      title: 'Shop',
      links: [
        { label: 'Boards', href: '#boards' },
        { label: 'Care', href: '#care' },
        { label: 'Gift cards', href: '#gifts' },
      ],
    },
    {
      title: 'Studio',
      links: [
        { label: 'Workshop', href: '#workshop' },
        { label: 'Classes', href: '#classes' },
        { label: 'Visit', href: '#visit' },
      ],
    },
  ],
  copyright: '© 2026 Oakline',
  legal: 'Privacy · Terms',
} satisfies Partial<ClosingProps>
const order = { label: 'Order a board', href: '#order' }

/** `ground="brand"`: the close, the directory and the legal row on the brand colour. */
export const BrandGround: Story = {
  name: 'Closing on the brand ground',
  args: {
    ...directory,
    ground: 'brand',
    title: 'A board for the next forty years',
    line: 'Cut to order, ready in five days.',
    action: order,
  },
}

/** `photo`: the close in a solid box over a photograph; a band above the words under 1024px. */
export const OverPhoto: Story = {
  name: 'Closing over a photo',
  args: {
    ...directory,
    title: 'Visit the workshop',
    line: 'Tuesday to Saturday in Marvila; the bench is by the window.',
    action: { label: 'Plan your visit', href: '#visit' },
    photo: { ...hills, alt: 'Low hills under an evening sun' },
  },
}

/** `aside`: a sign-up form beside the words, over the one-row `minimal` directory. */
export const WithForm: Story = {
  name: 'Closing with a form, minimal footer',
  args: {
    brand,
    title: 'Hear about new wood first',
    line: 'One email when a new timber arrives; nothing else.',
    aside: <SignupForm action={stay} buttonLabel="Sign up" note="Four emails a year, at most." />,
    footerVariant: 'minimal',
    links: [
      { label: 'Boards', href: '#boards' },
      { label: 'Workshop', href: '#workshop' },
      { label: 'Visit', href: '#visit' },
      { label: 'Instagram', href: 'https://instagram.example/oakline', external: true },
    ],
    copyright: '© 2026 Oakline',
    legal: 'Privacy · Terms',
  },
}

/** A photo and a form together: the form joins the words in their box. */
export const PhotoAndForm: Story = {
  name: 'Closing over a photo, with a form',
  args: {
    ...directory,
    title: 'Hear about new wood first',
    photo: { ...hills, alt: 'Low hills under an evening sun' },
    aside: <SignupForm action={stay} labelHidden buttonLabel="Sign up" />,
  },
}

/** ActionBand under a section's content: on the surface, and on the brand ground. */
export const ActionBands: Story = {
  name: 'ActionBand',
  args: { ...directory, title: '' },
  render: () => (
    <>
      <Section id="classes" aria-labelledby="classes-title">
        <SectionHead
          id="classes-title"
          title="Saturday classes"
          intro="Four hours at the bench, a board to take home."
        />
        <Steps
          variant="line"
          items={[
            { id: '1', title: 'Pick the wood', text: 'Oak, walnut or ash, from the workshop’s rack.' },
            { id: '2', title: 'Cut and shape', text: 'On the bandsaw, with one of us beside you.' },
            { id: '3', title: 'Oil and sign', text: 'Two coats, and your initials burnt in.' },
          ]}
        />
        <ActionBand
          level={3}
          className="mt-16"
          title="Book a Saturday class"
          line="Six people a class, from January."
          actions={
            <ButtonRow>
              <ButtonLink href="#book" arrow>
                Book a seat
              </ButtonLink>
              <ButtonLink href="#classes" variant="secondary">
                See the dates
              </ButtonLink>
            </ButtonRow>
          }
        />
      </Section>
      <Section id="trade" aria-labelledby="trade-title">
        <SectionHead
          id="trade-title"
          title="For restaurants and shops"
          intro="Boards with your name burnt in, from ten at a time."
        />
        <FeatureGrid
          layout="list"
          items={[
            { id: 'name', title: 'Your name burnt in', text: 'On the front, the back or the handle.' },
            { id: 'sizes', title: 'Any of the four shapes', text: 'Mixed in one order if you like.' },
            { id: 'repair', title: 'Re-oiled for free', text: 'Send them back once a year.' },
          ]}
        />
        <ActionBand
          level={3}
          ground="brand"
          className="mt-16"
          title="Ask for a trade price"
          line="We answer within two working days."
          actions={
            <ButtonLink href="#trade-form" arrow>
              Ask for a price
            </ButtonLink>
          }
        />
      </Section>
    </>
  ),
}

/** SiteFooter `variant="minimal"` on its own. */
export const MinimalFooter: Story = {
  name: 'SiteFooter, minimal',
  args: { ...directory, title: '' },
  render: () => (
    <SiteFooter
      variant="minimal"
      brand={brand}
      links={[
        { label: 'Boards', href: '#boards' },
        { label: 'Workshop', href: '#workshop' },
        { label: 'Visit', href: '#visit' },
      ]}
      copyright="© 2026 Oakline"
      legal="Privacy · Terms"
    />
  ),
}
