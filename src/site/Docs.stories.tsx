import type { Meta, StoryObj } from '@storybook/react-vite'
import { Callout } from './Callout.js'
import { PostPager } from './PostPager.js'
import { Prose } from './Prose.js'

const meta = {
  title: 'Site/Docs',
  component: Callout,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Callout>
export default meta
type Story = StoryObj<typeof meta>

/** The four tones in an article's column: each says what it is in its title and icon, not colour alone. */
export const Callouts: Story = {
  render: () => (
    <div className="wrap py-12">
      <div className="flex max-w-[68ch] flex-col gap-6">
        <Callout>Stock counts update every five minutes, not the moment a sale goes through.</Callout>
        <Callout tone="tip">Scan a shelf’s label to count everything on it at once.</Callout>
        <Callout tone="warning" title="Before you import">
          <p>Save a copy of your current stock first. An import replaces counts; it does not add to them.</p>
        </Callout>
        <Callout tone="danger">
          <p>Deleting a location deletes its counts. Move the items first:</p>
          <ul className="list-disc pl-5">
            <li>Open the location and choose every item.</li>
            <li>Choose “Move to…” and pick the new place.</li>
          </ul>
        </Callout>
      </div>
    </div>
  ),
}

// the markup GitHub and remark/rehype alert plugins write for `> [!NOTE]`, icons included
const octicon = (d: string) => (
  <svg className="octicon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d={d} />
  </svg>
)
const INFO =
  'M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z'
const ALERT =
  'M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z'

const alerts = [
  ['note', 'Note', INFO, 'Counts are kept per location.'],
  ['tip', 'Tip', INFO, 'Press / to search from any page.'],
  ['important', 'Important', INFO, 'Exports include every location you can see.'],
  ['warning', 'Warning', ALERT, 'An import replaces counts; save a copy first.'],
  ['caution', 'Caution', ALERT, 'Deleting a location deletes its counts.'],
] as const

/** Alerts written in Markdown (`> [!WARNING]`) inside Prose look like Callout, with no component. */
export const MarkdownAlerts: Story = {
  render: () => (
    <div className="wrap py-12">
      <Prose>
        <h2 id="import">Importing stock</h2>
        <p>Upload a spreadsheet with one row per item and one column per location.</p>
        {alerts.map(([type, title, icon, text]) => (
          <div key={type} className={`markdown-alert markdown-alert-${type}`} dir="auto">
            <p className="markdown-alert-title" dir="auto">
              {octicon(icon)}
              {title}
            </p>
            <p dir="auto">{text}</p>
          </div>
        ))}
        <p>Then choose Import. A long file takes a minute or two.</p>
      </Prose>
    </div>
  ),
}

/** The end of a post or a doc page: both links, a lone one keeping its side, and long titles. A page has one; each here has its own name. */
export const PostPagers: Story = {
  render: () => (
    <div className="wrap flex flex-col gap-12 py-12">
      <PostPager
        previous={{ title: 'Counting stock with a phone', href: '#counting' }}
        next={{ title: 'Moving items between locations', href: '#moving' }}
      />
      <PostPager
        labels={{ nav: 'More guides' }}
        previous={{ title: 'Setting up your first location', href: '#first' }}
      />
      <PostPager
        labels={{ nav: 'More pages' }}
        next={{
          title: 'What happens to your counts when two people scan the same shelf at the same time',
          href: '#same-time',
        }}
      />
    </div>
  ),
}
