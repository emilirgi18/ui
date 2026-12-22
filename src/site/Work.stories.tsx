import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Col, Grid } from '../foundations/Grid.js'
import { Mark } from '../foundations/Mark.js'
import { Heading } from '../foundations/Typography.js'
import { CaseHeader } from './CaseHeader.js'
import { ProjectGrid, type Project } from './ProjectGrid.js'
import { Prose } from './Prose.js'
import { SiteHeader } from './SiteHeader.js'
import { TagFilter, type FilterTag } from './TagFilter.js'

const meta = {
  title: 'Site/Portfolio and cases',
  component: ProjectGrid,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof ProjectGrid>
export default meta
type Story = StoryObj<typeof meta>

const scene = (id: string) => ({ src: `demo/scene-${id}.svg`, alt: '', width: 1600, height: 1200 })

const projects: Project[] = [
  {
    id: 'saar',
    title: 'A shop that takes cake orders a week ahead',
    client: 'Saar Bakery, Tartu',
    href: '#saar',
    tags: ['Branding', 'Web'],
    photo: scene('dawn'),
  },
  {
    id: 'mets',
    title: 'Trail maps for a forest of 40 paths',
    client: 'Mets Trails, Otepää',
    href: '#mets',
    tags: ['Print', 'Wayfinding'],
    photo: scene('meadow'),
  },
  {
    id: 'loom',
    title: 'A booking page for weaving classes',
    client: 'Loom Studio, Viljandi',
    href: '#loom',
    tags: ['Web'],
    photo: scene('dusk'),
  },
  {
    id: 'kohvik',
    title: 'Menus that change with the season',
    client: 'Kohvik Talu, Pärnu',
    href: '#kohvik',
    tags: ['Branding', 'Print'],
    photo: scene('snow'),
  },
  {
    id: 'raamat',
    title: 'Covers for a series of twelve short books',
    client: 'Raamat Press, Tallinn',
    href: '#raamat',
    tags: ['Print'],
    photo: scene('night'),
  },
]

const tags: FilterTag[] = [
  { id: 'branding', label: 'Branding', href: '#branding', count: 2 },
  { id: 'web', label: 'Web', href: '#web', count: 2 },
  { id: 'print', label: 'Print', href: '#print', count: 3 },
  { id: 'wayfinding', label: 'Wayfinding', href: '#wayfinding', count: 1 },
]

const header = (
  <SiteHeader
    brand={{ name: 'Lind Studio', mark: <Mark>L</Mark>, href: '#top' }}
    items={[
      { label: 'Work', href: '#work', current: true },
      { label: 'Studio', href: '#studio' },
      { label: 'Contact', href: '#contact' },
    ]}
    action={{ label: 'Start a project', href: '#start' }}
  />
)

function WorkPage({ current, list, featured }: { current?: string; list: Project[]; featured?: boolean }) {
  return (
    <>
      {header}
      <main id="main" className="pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))] pb-24">
        <div className="wrap">
          <h1 className="text-h1 tracking-display-xl text-ink">Work</h1>
          <p className="mt-4 max-w-[52ch] text-lead text-pretty text-muted">
            Shops, maps, menus and books for small companies in Estonia, since 2019.
          </p>
          <TagFilter
            className="mt-10"
            all={{ label: 'All work', href: '#work', count: projects.length }}
            tags={tags}
            current={current}
          />
          <ProjectGrid
            className="mt-10"
            projects={list}
            featured={featured}
            titleLevel={2}
            empty="No projects with this tag yet."
          />
        </div>
      </main>
    </>
  )
}

/** The work page: every project, the newest across the width; "All work" is the current filter. */
export const Work: Story = {
  args: { projects, featured: true },
  render: (args) => <WorkPage list={args.projects} featured={args.featured} />,
}

/** A tag's page, served by the site: its link filled and marked current, its projects two across. */
export const FilteredByTag: Story = {
  args: { projects: projects.filter((p) => p.tags?.includes('Branding')) },
  render: (args) => <WorkPage list={args.projects} current="branding" />,
}

/** A tag with no projects: the grid's empty line. */
export const EmptyTag: Story = {
  args: { projects: [] },
  render: (args) => <WorkPage list={args.projects} current="wayfinding" />,
}

const chapters = [
  {
    id: 'the-problem',
    title: 'The problem',
    text: 'Saar Bakery took cake orders by phone, on paper, between serving customers. One in ten orders had a wrong date, and the ovens were full on Fridays and empty on Tuesdays.',
  },
  {
    id: 'what-we-made',
    title: 'What we made',
    text: "A shop that shows each cake with the days it can be ready, and takes orders a week ahead. The bakers see the week's orders on one screen in the kitchen.",
  },
]

/** The case's chapters: each heading on the left, its text on the right, both on the page's edges. */
function CaseBody() {
  return (
    <article className="wrap flex flex-col gap-16 py-16 lg:gap-24">
      {chapters.map((chapter) => (
        <Grid key={chapter.id} as="section" aria-labelledby={chapter.id} className="gap-y-4">
          <Col span={{ base: 12, lg: 5 }}>
            <Heading level={2} size="h3" id={chapter.id} className="text-balance">
              {chapter.title}
            </Heading>
          </Col>
          <Col span={{ base: 12, lg: 6 }} start={{ lg: 7 }}>
            <Prose>
              <p>{chapter.text}</p>
            </Prose>
          </Col>
        </Grid>
      ))}
    </article>
  )
}

/**
 * A case study: the client and title, four facts beside them, three results, the cover cut by the
 * screen; then each chapter's heading on the left and its text on the right. Cover: Johann Jaritz,
 * CC BY-SA 3.0 AT, via Wikimedia Commons.
 */
export const CaseStudy: Story = {
  args: { projects },
  render: () => (
    <>
      {header}
      <main id="main">
        <CaseHeader
          client="Saar Bakery, Tartu"
          title="A shop that takes cake orders a week ahead"
          lead="Orders came by phone and on paper. Now they come through a shop that knows what the ovens can bake each day."
          facts={[
            { id: 'year', label: 'Year', value: '2026' },
            { id: 'work', label: 'Services', value: 'Branding, web' },
            { id: 'time', label: 'Time', value: 'Ten weeks' },
            { id: 'team', label: 'Team', value: 'Three people' },
          ]}
          figures={[
            { id: 'online', value: '3×', label: 'cake orders online' },
            { id: 'wrong', value: '0', label: 'orders with a wrong date since May' },
            { id: 'days', value: '7', label: 'days ahead you can order' },
          ]}
          photo={{
            src: 'demo/photos/m33603672-1800.webp',
            srcSet: 'demo/photos/m33603672-1200.webp 1200w, demo/photos/m33603672-1800.webp 1800w',
            width: 1800,
            height: 1192,
            alt: "Rye loaves on the stone floor of the bakery's oven",
            position: '50% 80%',
            priority: true,
          }}
        />
        <CaseBody />
      </main>
    </>
  ),
}

/** Without a cover the header is as tall as its words, facts and results. */
export const CaseWithoutCover: Story = {
  args: { projects },
  render: () => (
    <>
      {header}
      <main id="main">
        <CaseHeader
          client="Mets Trails, Otepää"
          title="Trail maps for a forest of 40 paths"
          facts={[
            { id: 'year', label: 'Year', value: '2025' },
            { id: 'work', label: 'Services', value: 'Print, wayfinding' },
          ]}
        />
        <CaseBody />
      </main>
    </>
  ),
}

function FilterInPlacePage() {
  const [tag, setTag] = useState<string | undefined>()
  const label = tags.find((t) => t.id === tag)?.label
  const list = tag ? projects.filter((p) => p.tags?.includes(String(label))) : projects
  return (
    <>
      {header}
      <main id="main" className="pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))] pb-24">
        <div className="wrap">
          <h1 className="text-h1 tracking-display-xl text-ink">Work</h1>
          <TagFilter
            className="mt-10"
            all={{ label: 'All work', href: '#work', count: projects.length }}
            tags={tags}
            current={undefined}
            onChange={setTag}
            resultsLabel={`${list.length} ${list.length === 1 ? 'project' : 'projects'}`}
          />
          <ProjectGrid
            className="mt-6"
            projects={list}
            titleLevel={2}
            empty="No projects with this tag yet."
          />
        </div>
      </main>
    </>
  )
}

/** Filtering in place: a tag filters the list here, the address follows, and Back goes to the last tag. */
export const FilterInPlace: Story = {
  args: { projects },
  render: () => <FilterInPlacePage />,
}
