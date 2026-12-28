import type { Meta, StoryObj } from '@storybook/react-vite'
import { Callout } from './Callout.js'
import { CodeBlock } from './CodeBlock.js'
import { DocsLayout, type DocsNavGroup } from './DocsLayout.js'
import { OnThisPage } from './OnThisPage.js'
import { PostPager } from './PostPager.js'
import { Prose } from './Prose.js'
import { SiteHeader } from './SiteHeader.js'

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

// what Shiki writes inside <code> with two themes (github-light-default and github-dark-default, as
// the README says): the light colour inline, the dark one as --shiki-dark
const tok = (light: string, dark: string, text: string) =>
  `<span style="color:${light};--shiki-dark:${dark}">${text}</span>`
const K = (t: string) => tok('#CF222E', '#FF7B72', t)
const S = (t: string) => tok('#0A3069', '#A5D6FF', t)
const F = (t: string) => tok('#6639BA', '#D2A8FF', t)
const P = (t: string) => tok('#1F2328', '#F0F6FC', t)
const N = (t: string) => tok('#0550AE', '#79C0FF', t)
const line = (...parts: string[]) => `<span class="line">${parts.join('')}</span>`
const shiki = [
  line(K('import'), P(' { '), F('createClient'), P(' } '), K('from'), S(" '@ladu/sdk'")),
  line(),
  line(
    K('const'),
    P(' ladu '),
    K('='),
    P(' '),
    F('createClient'),
    P('({ key: process.env.'),
    N('LADU_KEY'),
    P(' })'),
  ),
  line(
    K('const'),
    P(' count '),
    K('='),
    P(' '),
    K('await'),
    P(' ladu.counts.'),
    F('get'),
    P('('),
    S("'mug-sage'"),
    P(')'),
  ),
].join('\n')

const nav: DocsNavGroup[] = [
  {
    title: 'Start',
    items: [
      { label: 'Introduction', href: '#intro' },
      {
        label: 'Installing',
        href: '#install',
        items: [
          { label: 'With npm', href: '#npm' },
          { label: 'With a script tag', href: '#script', badge: 'New' },
        ],
      },
      { label: 'Your first count', href: '#first' },
    ],
  },
  {
    title: 'Guides',
    items: [
      { label: 'Counting with a phone', href: '#phone' },
      {
        label: 'Locations',
        href: '#locations',
        items: [
          { label: 'Adding a location', href: '#add-location' },
          { label: 'Moving items between locations', href: '#moving' },
        ],
      },
      { label: 'Importing stock', href: '#import' },
      { label: 'Exports', href: '#exports' },
    ],
  },
  {
    title: 'API',
    items: [
      { label: 'Keys', href: '#keys' },
      { label: 'Counts', href: '#counts' },
      { label: 'Webhooks', href: '#webhooks', badge: 'Beta' },
    ],
  },
]

const onThisPage = [
  { id: 'install-npm', label: 'Install the package' },
  { id: 'make-key', label: 'Make a key' },
  { id: 'read-count', label: 'Read a count' },
  { id: 'next-steps', label: 'Next steps' },
]

/** A docs page: the navigation, the page with code and a callout, and OnThisPage. On phones the navigation folds behind "Docs menu". */
export const DocsPage: Story = {
  render: () => (
    <>
      <SiteHeader
        brand={{ name: 'Ladu' }}
        items={[
          { label: 'Product', href: '#product' },
          { label: 'Docs', href: '#docs' },
          { label: 'Pricing', href: '#pricing' },
        ]}
        action={{ label: 'Start a free trial', href: '#trial' }}
      />
      <main id="main" className="wrap below-header pb-24">
        <DocsLayout nav={nav} current="#npm" aside={<OnThisPage items={onThisPage} />}>
          <h1 className="text-h2 text-ink">Install with npm</h1>
          <p className="mt-4 max-w-[68ch] text-lead text-muted">
            The SDK reads and changes counts from your own code. It runs in Node 20 or later and in the
            browser.
          </p>
          <Prose className="mt-10">
            <h2 id="install-npm">Install the package</h2>
            <p>Add the SDK to your project:</p>
            <CodeBlock language="sh" code="npm install @ladu/sdk" />
            <h2 id="make-key">Make a key</h2>
            <p>
              Open <strong>Settings → API keys</strong> and choose <strong>New key</strong>. Keep it on your
              server: a key can change every count in your account.
            </p>
            <Callout tone="warning" title="Keep keys out of the browser">
              A key in a web page can be read by anyone who opens it. Call the API from your server.
            </Callout>
            <h2 id="read-count">Read a count</h2>
            <CodeBlock title="count.ts" language="ts" html={shiki} />
            <p>
              A count is a number per location. <code>get</code> returns all of them, and the total.
            </p>
            <h2 id="next-steps">Next steps</h2>
            <p>Change a count, or have Ladu call you when one changes.</p>
          </Prose>
          <PostPager
            className="mt-16 max-w-[68ch]"
            labels={{ nav: 'More pages' }}
            previous={{ title: 'Introduction', href: '#intro' }}
            next={{ title: 'With a script tag', href: '#script' }}
          />
        </DocsLayout>
      </main>
    </>
  ),
}

/** Plain text, Shiki's two themes (switch the theme to see the dark colours), a long line that scrolls and one that wraps. */
export const CodeBlocks: Story = {
  render: () => (
    <div className="wrap flex max-w-[68ch] flex-col gap-8 py-12">
      <CodeBlock language="sh" code="npm install @ladu/sdk" />
      <CodeBlock title="count.ts" language="ts" html={shiki} />
      <CodeBlock
        title="a-very-long-file-name-that-does-not-fit-in-the-header-on-a-phone.config.ts"
        language="ts"
        code={
          "export const config = { key: process.env.LADU_KEY, location: 'telliskivi-workshop-back-room', retries: 3, timeoutMs: 10_000 }"
        }
      />
      <CodeBlock
        title="Wrapped"
        wrap
        code={
          "export const config = { key: process.env.LADU_KEY, location: 'telliskivi-workshop-back-room', retries: 3, timeoutMs: 10_000 }"
        }
      />
      <CodeBlock code={'line one\nline two'} labels={{ copy: 'Kopeeri', copied: 'Kopeeritud' }} />
    </div>
  ),
}
