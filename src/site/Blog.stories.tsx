import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert } from '../feedback/Alert.js'
import { Card, CardHeader } from '../data/Card.js'
import { Breadcrumb, Breadcrumbs } from '../navigation/Breadcrumbs.js'
import { Tab, TabList, TabPanel, Tabs } from '../navigation/Tabs.js'
import { ButtonLink } from '../foundations/Button.js'
import { Disclosure } from '../foundations/Disclosure.js'
import { Callout } from './Callout.js'
import { CodeBlock } from './CodeBlock.js'
import { Col, Grid } from '../foundations/Grid.js'
import { Mark } from '../foundations/Mark.js'
import { ArticleHeader } from './ArticleHeader.js'
import { OnThisPage } from './OnThisPage.js'
import { PostList, type Post } from './PostList.js'
import { Prose } from './Prose.js'
import { SiteHeader } from './SiteHeader.js'

const meta = {
  title: 'Site/Blog and articles',
  component: PostList,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof PostList>
export default meta
type Story = StoryObj<typeof meta>

const scene = (id: string) => ({ src: `demo/scene-${id}.svg`, alt: '', width: 1600, height: 1200 })

const posts: Post[] = [
  {
    id: 'oak',
    title: 'Why we dry oak for two years before we cut a board',
    href: '#oak',
    date: '2026-11-30',
    tag: 'Wood',
    excerpt:
      'A plank that dries too fast splits in your kitchen. Ours stand in the barn behind the workshop for two summers, turned every spring.',
    photo: scene('dawn'),
  },
  {
    id: 'oil',
    title: 'Oil or wax: what keeps a board from drying out',
    href: '#oil',
    date: '2026-11-12',
    tag: 'Care',
    excerpt:
      'Linseed oil soaks in and needs a month to cure; beeswax sits on top and wears off with each wash.',
    photo: scene('meadow'),
  },
  {
    id: 'end-grain',
    title: 'End grain boards, and why they cost twice as much',
    href: '#end-grain',
    date: '2026-10-28',
    tag: 'Wood',
    excerpt: 'Two hundred small blocks glued with their fibres standing up: the knife slips between them.',
    photo: scene('dusk'),
  },
  {
    id: 'market',
    title: 'Three weekends at the Christmas market in Tartu',
    href: '#market',
    date: '2026-10-09',
    tag: 'Workshop',
    excerpt: 'Where to find our stall, what we bring, and the boards we only make for the market.',
    photo: scene('snow'),
  },
  {
    id: 'birch',
    title: 'Birch from the same forest for ten years',
    href: '#birch',
    date: '2026-09-21',
    tag: 'Wood',
    excerpt: 'Our birch comes from one family forest near Elva, cut in winter when the sap is down.',
    photo: scene('night'),
  },
  {
    id: 'apprentice',
    title: 'Our first apprentice, and what she made in her first month',
    href: '#apprentice',
    date: '2026-09-02',
    tag: 'Workshop',
    excerpt: 'Mari came from a joinery course in Viljandi; her first board now hangs in our shop.',
    photo: { src: 'demo/hills.svg', alt: '', width: 1600, height: 900 },
  },
  {
    id: 'knives',
    title: 'The knives that are kind to a board',
    href: '#knives',
    date: '2026-08-15',
    tag: 'Care',
    excerpt: 'A sharp knife marks a board less than a dull one: it cuts the fibres instead of crushing them.',
    photo: scene('dawn'),
  },
]

const header = (
  <SiteHeader
    brand={{ name: 'Kask & Co', mark: <Mark>K</Mark>, href: '#top' }}
    items={[
      { label: 'Boards', href: '#boards' },
      { label: 'Journal', href: '#journal', current: true },
      { label: 'Contact', href: '#contact' },
    ]}
    action={{ label: 'Order a board', href: '#order' }}
  />
)

const pageTop = 'below-header'

/** The journal's first page: the newest post across the width, the rest three across, older posts linked. */
export const Index: Story = {
  args: { posts, featured: true },
  render: (args) => (
    <>
      {header}
      <main id="main" className={`${pageTop} pb-24`}>
        <div className="wrap">
          <h1 className="text-h1 tracking-display-xl text-ink">Journal</h1>
          <p className="mt-4 max-w-[52ch] text-lead text-pretty text-muted">
            Notes from the workshop in Tartu: the wood we buy, how we dry it, and how to keep a board for
            twenty years.
          </p>
          <PostList {...args} titleLevel={2} className="mt-12" />
          <div className="mt-16 flex justify-center">
            <ButtonLink href="#page-2" variant="secondary">
              Older posts
            </ButtonLink>
          </div>
        </div>
      </main>
    </>
  ),
}

/** Equal cards: three across from 1024px, two from 640px, one on a phone. */
export const Cards: Story = {
  args: { posts: posts.slice(0, 6) },
  render: (args) => (
    <div className="wrap py-12">
      <PostList {...args} />
    </div>
  ),
}

/** Ruled rows by date, no photographs: an archive or a news page. */
export const Rows: Story = {
  args: { posts, layout: 'rows' },
  render: (args) => (
    <div className="wrap py-12">
      <div className="max-w-[calc((100%-11*var(--gutter))*8/12+7*var(--gutter))] max-lg:max-w-none">
        <PostList {...args} />
      </div>
    </div>
  ),
}

const contents = [
  { id: 'two-summers', label: 'Two summers in the barn' },
  { id: 'how-we-check', label: 'How we check a plank' },
  { id: 'the-meter', label: 'The meter', level: 3 as const },
  { id: 'by-hand', label: 'By hand', level: 3 as const },
  { id: 'what-it-costs', label: 'What it costs' },
]

function OakArticle() {
  return (
    <Prose as="article">
      <p>
        Oak from the sawmill is wet: a fresh plank holds about as much water as wood. Dried in a kiln it is
        ready in three weeks, and it looks ready. Then it meets a warm kitchen in January and splits along its
        length.
      </p>
      <h2 id="two-summers">Two summers in the barn</h2>
      <p>
        Our planks stand on edge in the barn behind the workshop, a finger&apos;s width apart, so the air
        reaches every face. We turn them each spring. After two summers they hold about{' '}
        <strong>twelve parts water</strong> in a hundred, the same as the rooms they will live in.
      </p>
      <blockquote>
        <p>
          A board should be as dry as the room it ends up in. Any drier and it swells; any wetter and it
          cracks.
        </p>
      </blockquote>
      <h2 id="how-we-check">How we check a plank</h2>
      <p>
        We weigh every plank when it comes in and write the weight on its end in chalk. Each spring we weigh
        it again. When it stops getting lighter, it is ready for the <a href="#planer">planer</a>.
      </p>
      <h3 id="the-meter">The meter</h3>
      <p>
        A pin meter reads the water in the wood from the current between two pins. Press <kbd>Hold</kbd> and
        it keeps the reading; ours says <code>12.4%</code> for most of last year&apos;s oak.
      </p>
      <h3 id="by-hand">By hand</h3>
      <ul>
        <li>A dry plank rings when you knock on it; a wet one thuds.</li>
        <li>Its end grain shows no dark ring.</li>
        <li>
          It weighs the same two springs in a row:
          <ul>
            <li>within 100 grams for a short plank,</li>
            <li>within 200 grams for a long one.</li>
          </ul>
        </li>
      </ul>
      <figure>
        <img
          src="demo/scene-meadow.svg"
          alt="Oak planks standing on edge in the barn"
          width="1600"
          height="1200"
        />
        <figcaption>The barn in May, the second summer&apos;s planks on the left.</figcaption>
      </figure>
      <h2 id="what-it-costs">What it costs</h2>
      <p>Two years of waiting adds to the price of a board. This is where the money goes:</p>
      <table>
        <thead>
          <tr>
            <th>Step</th>
            <th>Time</th>
            <th>Share of the price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Buying the oak</td>
            <td>One day</td>
            <td>30%</td>
          </tr>
          <tr>
            <td>Drying in the barn</td>
            <td>Two summers</td>
            <td>15%</td>
          </tr>
          <tr>
            <td>Cutting, gluing and oiling</td>
            <td>Five days</td>
            <td>55%</td>
          </tr>
        </tbody>
      </table>
      <ol>
        <li>Buy the oak in winter, when the sap is down.</li>
        <li>Let it stand for two summers.</li>
        <li>Cut the board, and oil it three times.</li>
      </ol>
      <hr />
      <p>
        Questions about a board you own? Write to <a href="mailto:hello@kask.example">hello@kask.example</a>.
      </p>
    </Prose>
  )
}

/** A post: the header with its cover, then the text in the middle columns and "On this page" beside it. */
export const Article: Story = {
  args: { posts },
  render: () => (
    <>
      {header}
      <main id="main">
        <ArticleHeader
          title="Why we dry oak for two years before we cut a board"
          lead="A plank that dries too fast splits in your kitchen. Ours stand in the barn for two summers first."
          tag={{ label: 'Wood', href: '#wood' }}
          author={{ name: 'Liis Kask', href: '#liis', photo: { ...scene('dusk'), width: 400, height: 400 } }}
          date="2026-11-30"
          readingTime="6 min read"
          photo={{ ...scene('dawn'), alt: 'Oak planks drying in a barn', priority: true }}
        />
        <div className="wrap py-16">
          <Grid>
            <Col span={{ base: 12, lg: 3 }} start={{ lg: 10 }} className="lg:row-start-1">
              <OnThisPage items={contents} />
            </Col>
            <Col
              span={{ base: 12, lg: 7, xl: 6 }}
              start={{ lg: 3, xl: 4 }}
              className="max-lg:mt-8 lg:row-start-1"
            >
              <OakArticle />
            </Col>
          </Grid>
        </div>
      </main>
    </>
  ),
}

/** Without a cover the header is as tall as its words, and the text starts on the first screen. */
export const ArticleWithoutCover: Story = {
  args: { posts },
  render: () => (
    <>
      {header}
      <main id="main">
        <ArticleHeader
          title="Oil or wax: what keeps a board from drying out"
          tag={{ label: 'Care' }}
          author={{ name: 'Jaan Saar' }}
          date="2026-11-12"
          readingTime="4 min read"
        />
        <div className="wrap pb-24">
          <OakArticle />
        </div>
      </main>
    </>
  ),
}

const longUrl =
  'https://kask.example/journal/2026/11/why-we-dry-oak-for-two-years-before-we-cut-a-board?from=newsletter&issue=forty-two'

/** What a CMS may send: a wide table, a long code block, a long address, a large picture. Nothing widens the page. */
export const ProseWorstCases: Story = {
  args: { posts },
  render: () => (
    <div className="wrap py-12">
      <Prose>
        <h2 id="wide-table">A wide table</h2>
        <table tabIndex={0}>
          <thead>
            <tr>
              {['Board', 'Wood', 'Length', 'Width', 'Thickness', 'Weight', 'Oil', 'Price', 'In stock'].map(
                (h) => (
                  <th key={h}>{h}</th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {['Small', 'Medium', 'Large'].map((size, i) => (
              <tr key={size}>
                {[
                  size,
                  'Oak',
                  `${30 + i * 10} cm`,
                  `${20 + i * 5} cm`,
                  '3 cm',
                  `${1 + i} kg`,
                  'Linseed',
                  `€${45 + i * 20}`,
                  'Yes',
                ].map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <h2 id="long-code">A long code block</h2>
        <pre tabIndex={0}>
          <code>{`<a href="${longUrl}" class="board-link">Why we dry oak for two years before we cut a board</a>`}</code>
        </pre>
        <h2 id="long-address">A long address</h2>
        <p>
          The post lives at <a href={longUrl}>{longUrl}</a>, and a word as long as
          Kõrvetamisvastasevõitluskomiteeesimehehääletamisõigusetus still breaks.
        </p>
        <h2 id="large-picture">A large picture</h2>
        <img src="demo/hills.svg" alt="Low hills under an evening sun" width="3200" height="1800" />
        <p className="text-muted">
          A class the site puts on an element inside wins over the box&apos;s rules: this paragraph is muted.
        </p>
      </Prose>
    </div>
  ),
}

/**
 * Parts in an article keep the look they have in an app: Prose styles its own elements and the text
 * a part holds (a Callout's body, a TabPanel, a Card), never the part itself.
 */
export const ProseWithParts: Story = {
  args: { posts },
  render: () => (
    <div className="wrap py-12">
      <Prose>
        <p>
          Oil the board <a href="#oil">once a month</a>, and wipe it dry after each wash.
        </p>
        <ul>
          <li>Warm water and a little soap</li>
          <li>No dishwasher</li>
        </ul>
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb href="/care">Care</Breadcrumb>
          <Breadcrumb>Oiling</Breadcrumb>
        </Breadcrumbs>
        <ButtonLink href="#shop">Buy the oil</ButtonLink>
        <Callout title="Before the first use">
          <p>
            Oil it twice, a day apart: see <a href="#oil">how to oil</a>, and use <code>food-safe</code> oil.
          </p>
          <ul>
            <li>A soft cloth</li>
            <li>Ten minutes</li>
          </ul>
        </Callout>
        <Alert title="Sold out">
          <p>
            The large board is back in March. <a href="#notify">Tell me when</a>.
          </p>
        </Alert>
        <Disclosure title="Why oil and not wax?">
          <p>
            Oil soaks in; wax sits on top. <a href="#wax">More on wax</a>.
          </p>
        </Disclosure>
        <Tabs>
          <TabList aria-label="Oils">
            <Tab id="linseed">Linseed</Tab>
            <Tab id="mineral">Mineral</Tab>
          </TabList>
          <TabPanel id="linseed">
            <p>
              Dries hard in a week. <a href="#linseed">Where to buy it</a>.
            </p>
          </TabPanel>
          <TabPanel id="mineral">
            <p>Never dries, so oil more often.</p>
          </TabPanel>
        </Tabs>
        <Card>
          <CardHeader title="Care kit" />
          <p>
            Oil, a cloth and a brush. <a href="#kit">See the kit</a>.
          </p>
        </Card>
        <CodeBlock language="sh" code="oil --coats 2 --wait 24h" />
      </Prose>
    </div>
  ),
}
