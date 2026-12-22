import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchField } from '../forms/SearchField.js'
import { Pagination } from '../navigation/Pagination.js'
import { HelpHome, type HelpTopic } from './HelpHome.js'
import { SearchDialog } from './search-dialog.js'
import { searchWords } from './search-marks.js'
import { SearchResults, type SearchHit } from './SearchResults.js'
import { SiteHeader } from './SiteHeader.js'
import { SearchTrigger, SiteSearch } from './SiteSearch.js'

const meta = {
  title: 'Site/Help centre',
  component: HelpHome,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof HelpHome>
export default meta
type Story = StoryObj<typeof meta>

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const topics: HelpTopic[] = [
  {
    id: 'classes',
    title: 'Booking a class',
    href: '#classes',
    description: 'Times, places, moving or cancelling a class.',
    count: 14,
    icon: icon('M4 7h16M4 7v12h16V7M4 7l2-3h12l2 3M9 12h6'),
  },
  {
    id: 'shop',
    title: 'Orders and delivery',
    href: '#shop',
    description: 'Where your order is, delivery times, returns.',
    count: 9,
    icon: icon('M3 7h13v10H3zM16 10h3l2 3v4h-5M7 19a2 2 0 1 0 0-.01M18 19a2 2 0 1 0 0-.01'),
  },
  {
    id: 'pay',
    title: 'Paying',
    href: '#pay',
    description: 'Cards, gift cards and invoices for companies.',
    count: 6,
    icon: icon('M3 6h18v12H3zM3 10h18M7 15h4'),
  },
  {
    id: 'kiln',
    title: 'Firing your pieces',
    href: '#kiln',
    description: 'When your work is ready, glazes, and collecting it.',
    count: 1,
    icon: icon('M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-4 2-6 5-10Z'),
  },
  {
    id: 'account',
    title: 'Your account',
    href: '#account',
    description: 'Signing in, your details and your data.',
    count: 7,
    icon: icon('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 20c1.5-4 4.5-6 8-6s6.5 2 8 6'),
  },
  { id: 'gifts', title: 'Gift cards', href: '#gifts', description: 'Buying, using and checking a balance.' },
]

const search = (
  <form role="search" action="#search" method="get" aria-label="Help articles">
    <SearchField name="q" aria-label="Search help articles" placeholder="Search help articles" />
  </form>
)

/** A help centre’s first page: search, topics as cards, the most read articles and a way to a person. */
export const Home: Story = {
  args: {
    title: 'How can we help?',
    intro: 'Answers about classes, the shop and your account at Savi Studio.',
    search,
    topics,
    popular: [
      { title: 'Can I move my class to another day?', href: '#move' },
      { title: 'When will my fired pieces be ready?', href: '#ready' },
      { title: 'How do I use a gift card in the shop?', href: '#gift' },
      { title: 'What should I wear to a wheel class?', href: '#wear' },
    ],
    contact: (
      <p>
        <span className="font-medium">Still stuck?</span> Write to{' '}
        <a className="underline underline-offset-4" href="mailto:help@savi.example">
          help@savi.example
        </a>{' '}
        and we answer within a working day.
      </p>
    ),
  },
  render: (args) => (
    <main id="main" className="wrap py-16">
      <HelpHome {...args} />
    </main>
  ),
}

/** Long titles and descriptions, no icons, no popular list: the cards keep one height per row. */
export const LongWords: Story = {
  args: {
    title: 'Hilfe und häufige Fragen zu Kursen, Bestellungen und Ihrem Kundenkonto',
    titleLevel: 1,
    locale: 'de-DE',
    labels: { topics: 'Themen', count: { one: '{count} Artikel', other: '{count} Artikel' } },
    topics: topics.map((t) => ({
      ...t,
      icon: undefined,
      title: `${t.title}: Fragen und Antworten`,
      description: `${t.description} Alles, was Sie vor dem ersten Besuch wissen sollten.`,
    })),
  },
  render: (args) => (
    <main id="main" className="wrap py-16">
      <HelpHome {...args} />
    </main>
  ),
}

const articles: SearchHit[] = [
  {
    title: 'Glazes for beginners',
    href: '#glazes',
    path: 'Firing your pieces',
    excerpt:
      'A glaze is a thin coat of glass. We keep twelve glazes in the studio; ask before you bring your own.',
  },
  {
    title: 'When will my glazed pieces be ready?',
    href: '#ready',
    path: 'Firing your pieces',
    excerpt: 'Glazed pieces go into the second firing on Thursdays and are ready to collect a week later.',
  },
  {
    title: 'Can I glaze at home?',
    href: '#home',
    path: 'Classes',
    excerpt:
      'You can, with a glaze that suits our kiln. Bring the piece back dry and we fire it with the next load.',
  },
  {
    title: 'Crème, sage and slate: our glaze colours',
    href: '#colours',
    path: 'Shop › Glazes',
    excerpt: 'Each colour looks different on red and on white clay. The tiles by the door show both.',
  },
  {
    title: 'Moving or cancelling a class',
    href: '#move',
    path: 'Booking a class',
    excerpt:
      'Move a class up to a day before it starts. Later than that, we keep your place for the next one.',
  },
]

/** The story's search: the articles whose words hold every word of the query, after a short wait. */
const fold = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const searchArticles = (query: string, signal: AbortSignal) =>
  new Promise<SearchHit[]>((resolve, reject) => {
    const words = searchWords(query)
    const timer = setTimeout(
      () =>
        resolve(
          articles.filter((a) =>
            words.every((w) => fold(`${a.title} ${a.excerpt ?? ''} ${a.path ?? ''}`).includes(w)),
          ),
        ),
      250,
    )
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

const helpHeader = (
  <SiteHeader
    brand={{ name: 'Savi Studio' }}
    items={[
      { label: 'Classes', href: '#classes' },
      { label: 'Shop', href: '#shop' },
      { label: 'Help', href: '#help' },
    ]}
    end={<SearchTrigger action="#search" onSearch={searchArticles} compact="phone" />}
  />
)

const pageTop = 'pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))]'

/** The search page: the box with the query, the count, the marked results and the pages. Press Ctrl+K or / for the dialog. */
export const SearchPage: Story = {
  args: { title: 'Search', topics },
  render: () => (
    <>
      {helpHeader}
      <main id="main" className={`wrap ${pageTop} pb-24`}>
        <h1 className="text-h2 text-ink">Search</h1>
        <SiteSearch
          action="#search"
          defaultValue="glaze"
          onSearch={searchArticles}
          className="mt-6 max-w-xl"
          aria-label="Help articles"
        />
        <SearchResults
          className="mt-10 max-w-[68ch]"
          query="glaze"
          hits={articles.slice(0, 4)}
          total={23}
          pagination={<Pagination page={1} totalPages={6} href={(p) => `#page-${p}`} />}
        />
      </main>
    </>
  ),
}

/** Nothing found: the line, then the app's suggestions. */
export const SearchNothingFound: Story = {
  args: { title: 'Search', topics },
  render: () => (
    <main id="main" className="wrap py-16">
      <h1 className="text-h2 text-ink">Search</h1>
      <SiteSearch action="#search" defaultValue="raku firing" className="mt-6 max-w-xl" />
      <SearchResults
        className="mt-10 max-w-[68ch]"
        query="raku firing"
        hits={[]}
        empty={
          <p>
            Try a shorter word, or start from a topic:{' '}
            <a className="underline underline-offset-4" href="#kiln">
              Firing your pieces
            </a>
            .
          </p>
        }
      />
    </main>
  ),
}

/** The dialog open on a query: results as the visitor types, arrow keys to move, the last item to the search page. */
export const SearchDialogOpen: Story = {
  args: { title: 'Search', topics },
  render: () => (
    <>
      {helpHeader}
      <main id="main" className={`wrap ${pageTop} pb-24`}>
        <h1 className="text-h2 text-ink">How can we help?</h1>
      </main>
      <SearchDialog
        isOpen
        onOpenChange={() => {}}
        onSearch={searchArticles}
        action="#search"
        name="q"
        initialQuery="glaze"
      />
    </>
  ),
}
