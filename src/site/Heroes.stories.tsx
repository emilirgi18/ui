import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import { ButtonRow } from '../foundations/ButtonRow.js'
import { Mark } from '../foundations/Mark.js'
import { Photo } from '../foundations/Photo.js'
import { AppFrame } from './AppFrame.js'
import { CentredHero } from './CentredHero.js'
import { PhotoHero } from './PhotoHero.js'
import { Section } from './Section.js'
import { SiteHeader } from './SiteHeader.js'
import { SplitHero } from './SplitHero.js'
import { SignupForm } from './SignupForm.js'
import { VideoFrame } from './VideoFrame.js'

const meta = {
  title: 'Site/Heroes',
  component: Section,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Section>
export default meta
type Story = StoryObj<typeof meta>

// a story's form goes nowhere: its action keeps the visitor on the page
const stay = () => {}

/** An email field and its button: plain, label hidden, after an error, after a send, on the brand ground. */
export const Signup: Story = {
  name: 'SignupForm',
  args: { children: null },
  parameters: { layout: 'padded', sideBySide: true },
  render: () => (
    <div className="flex max-w-xl flex-col gap-10">
      <SignupForm action={stay} note="One email a month about new wood. Unsubscribe any time." />
      <SignupForm action={stay} labelHidden buttonLabel="Get the newsletter" />
      <SignupForm action={stay} message="That address bounced. Check it and try again." tone="danger" />
      <SignupForm action={stay} message="Thanks, you're on the list." />
      <div className="ground-brand rounded-box p-6">
        <SignupForm action={stay} buttonLabel="Hear about new wood" message="Thanks, you're on the list." />
      </div>
    </div>
  ),
}

/** A video that plays on a press (with captions), and a silent loop with its pause button. */
export const Video: Story = {
  name: 'VideoFrame',
  args: { children: null },
  parameters: { layout: 'padded', sideBySide: true },
  render: () => (
    <div className="grid max-w-5xl gap-8 md:grid-cols-2">
      <VideoFrame
        src="demo/hills-loop.webm"
        type="video/webm"
        poster="demo/hills.svg"
        title="The hills behind the workshop"
        captions={{ src: 'demo/hills-tour.en.vtt', srclang: 'en', label: 'English' }}
      />
      <VideoFrame
        src="demo/hills-loop.webm"
        type="video/webm"
        poster="demo/hills.svg"
        title="Evening light"
        loop
      />
    </div>
  ),
}

const hills = { src: 'demo/hills.svg', width: 1600, height: 900 }
const nav = [
  { label: 'Boards', href: '#boards' },
  { label: 'Workshop', href: '#workshop' },
  { label: 'Visit', href: '#visit' },
]

/** A hero under the site's header, as on a page. */
function Frame({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader
        brand={{ name: 'Kask & Co', mark: <Mark>K</Mark>, href: '#top' }}
        items={nav}
        action={{ label: 'Order a board', href: '#order' }}
      />
      <main id="main">{children}</main>
    </>
  )
}
const actions = (
  <ButtonRow>
    <ButtonLink href="#order" arrow>
      Order a board
    </ButtonLink>
    <ButtonLink href="#visit" variant="secondary">
      Visit the workshop
    </ButtonLink>
  </ButtonRow>
)

/** SplitHero: the words beside a photograph. */
export const Split: Story = {
  name: 'SplitHero, photo',
  args: { children: null },
  render: () => (
    <Frame>
      <SplitHero
        title="Oak boards, cut to order in Tartu"
        lead="Every board is cut, oiled and signed by hand; ready in five days."
        actions={actions}
        visual={<Photo {...hills} alt="Low hills under an evening sun" priority sizes="50vw" />}
      />
    </Frame>
  ),
}

/** SplitHero with the picture on the left: a product screen in an AppFrame, and a SignupForm. */
export const SplitLeft: Story = {
  name: 'SplitHero, screen on the left',
  args: { children: null },
  render: () => (
    <Frame>
      <SplitHero
        side="left"
        title="Invoices that send themselves"
        lead="Nordhaus sends 1,200 invoices a month without opening a spreadsheet."
        actions={<SignupForm action={stay} labelHidden buttonLabel="Start a free trial" />}
        visual={
          <AppFrame url="app.nordhaus.example/invoices">
            <Photo {...hills} alt="The invoice list, sorted by due date" priority sizes="50vw" />
          </AppFrame>
        }
      />
    </Frame>
  ),
}

/** SplitHero with a silent loop. */
export const SplitVideo: Story = {
  name: 'SplitHero, video',
  args: { children: null },
  render: () => (
    <Frame>
      <SplitHero
        title="A workshop at the edge of the hills"
        lead="Open to visitors on Saturdays from 10 to 4."
        actions={actions}
        visual={
          <VideoFrame
            src="demo/hills-loop.webm"
            type="video/webm"
            poster="demo/hills.svg"
            title="Evening light"
            loop
          />
        }
      />
    </Frame>
  ),
}

/** CentredHero without a visual: the type-only hero. */
export const TypeOnly: Story = {
  name: 'CentredHero, type only',
  args: { children: null },
  render: () => (
    <Frame>
      <CentredHero
        title="Boards that outlive the kitchen"
        lead="Oak and ash from forests within 80 km of Tartu, cut to order since 2009."
        actions={actions}
      />
    </Frame>
  ),
}

/** CentredHero with a product screen, cut by the screen's bottom edge, and a SignupForm. */
export const Product: Story = {
  name: 'CentredHero, product screen',
  args: { children: null },
  render: () => (
    <Frame>
      <CentredHero
        title="Invoices that send themselves"
        lead="Nordhaus sends 1,200 invoices a month without opening a spreadsheet."
        actions={<SignupForm action={stay} labelHidden buttonLabel="Start a free trial" />}
        visual={
          <AppFrame url="app.nordhaus.example/invoices">
            <Photo {...hills} alt="The invoice list, sorted by due date" priority sizes="80vw" />
          </AppFrame>
        }
      />
    </Frame>
  ),
}

/** PhotoHero with its words centred on the photograph. */
export const PhotoCentred: Story = {
  name: 'PhotoHero, centred',
  args: { children: null },
  render: () => (
    <Frame>
      <PhotoHero
        calm="centre"
        title="A workshop at the edge of the hills"
        lead="Open to visitors on Saturdays from 10 to 4."
        actions={actions}
        photo={{ ...hills, alt: 'Low hills under an evening sun' }}
      />
    </Frame>
  ),
}
