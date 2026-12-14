import type { Meta, StoryObj } from '@storybook/react-vite'
import { Section } from './Section.js'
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
