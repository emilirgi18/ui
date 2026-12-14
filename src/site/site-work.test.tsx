import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { CaseHeader } from './CaseHeader.js'
import { EventList } from './EventList.js'
import { OpenRoles } from './OpenRoles.js'
import { PostList } from './PostList.js'
import { ProjectGrid, type Project } from './ProjectGrid.js'
import { TagFilter } from './TagFilter.js'

const photo = { src: '/work.jpg', alt: '', width: 1600, height: 1200 }
const projects: Project[] = [
  {
    id: 'saar',
    title: 'A shop for a bakery',
    client: 'Saar Bakery',
    href: '/work/saar',
    tags: ['Branding', 'Web'],
    photo,
  },
  { id: 'mets', title: 'Trail maps', client: 'Mets Trails', href: '/work/mets', tags: ['Print'], photo },
]

describe('ProjectGrid', () => {
  it('names each card’s link by its title alone, the client and tags as text', async () => {
    const { container } = render(<ProjectGrid projects={projects} />)
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'A shop for a bakery',
      'Trail maps',
    ])
    expect(screen.getByRole('link', { name: 'A shop for a bakery' })).toHaveAttribute('href', '/work/saar')
    expect(screen.getByText('Branding · Web')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Saar Bakery' })).toBeNull()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2)
    expect(container.querySelector('[data-featured]')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('features the first project at 16:9, and takes the titles’ level', () => {
    const { container } = render(<ProjectGrid projects={projects} featured titleLevel={4} />)
    const cards = container.querySelectorAll('[data-slot="project"]')
    expect(cards[0]).toHaveAttribute('data-featured')
    expect(cards[0]?.querySelector('[data-slot="photo"]')).toHaveClass('aspect-video')
    expect(cards[1]?.querySelector('[data-slot="photo"]')).toHaveClass('aspect-[4/3]')
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(2)
  })

  it('shows the empty line when there are no projects, and nothing without one', () => {
    const { container, rerender } = render(
      <ProjectGrid projects={[]} empty="No projects with this tag yet." />,
    )
    expect(container.querySelector('[data-slot="project-grid"]')).toHaveAttribute('data-empty')
    expect(screen.getByText('No projects with this tag yet.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
    rerender(<ProjectGrid projects={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('TagFilter', () => {
  const tags = [
    { id: 'branding', label: 'Branding', href: '/work/branding', count: 4 },
    { id: 'web', label: 'Web', href: '/work/web' },
  ]

  it('marks the current tag’s link only, "All" first', async () => {
    const { container } = render(
      <TagFilter all={{ label: 'All work', href: '/work' }} tags={tags} current="branding" />,
    )
    const nav = screen.getByRole('navigation', { name: 'Filter by tag' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/work', '/work/branding', '/work/web'])
    expect(within(nav).getByRole('link', { name: 'Branding 4' })).toHaveAttribute('aria-current', 'page')
    expect(container.querySelectorAll('[aria-current]')).toHaveLength(1)
    expect(links[0]).toHaveClass('min-h-11')
    await expectNoAxeViolations(container)
  })

  it('marks "All" when no tag is current, and takes its name', () => {
    render(<TagFilter all={{ label: 'All posts', href: '/blog' }} tags={tags} label="Topics" />)
    const nav = screen.getByRole('navigation', { name: 'Topics' })
    expect(within(nav).getByRole('link', { name: 'All posts' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Web' })).not.toHaveAttribute('aria-current')
  })
})

describe('CaseHeader', () => {
  it('is a hero with one h1, the client, up to four facts and three figures, and its cover', async () => {
    const { container } = render(
      <CaseHeader
        client="Saar Bakery"
        title="A shop for a bakery"
        lead="Orders came by phone. Now they come through a shop."
        facts={[
          { id: 'year', label: 'Year', value: '2026' },
          { id: 'work', label: 'Services', value: 'Branding, web' },
          { id: 'time', label: 'Time', value: 'Ten weeks' },
          { id: 'team', label: 'Team', value: 'Three people' },
          { id: 'extra', label: 'Extra', value: 'Left out' },
        ]}
        figures={[
          { id: 'o', value: '3×', label: 'online orders' },
          { id: 'w', value: '0', label: 'wrong dates' },
          { id: 'd', value: '7', label: 'days ahead' },
          { id: 'x', value: '9', label: 'left out' },
        ]}
        photo={{ ...photo, alt: 'The shop on a phone', priority: true }}
      />,
    )
    const hero = screen.getByRole('region', { name: 'A shop for a bakery' })
    expect(hero).toHaveAttribute('data-hero', 'case')
    expect(hero).toHaveClass('hero')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByText('Saar Bakery')).toBeInTheDocument()
    const facts = container.querySelector('[data-slot="case-facts"]') as HTMLElement
    expect(facts.tagName).toBe('DL')
    expect(
      within(facts)
        .getAllByRole('term')
        .map((term) => term.textContent),
    ).toEqual(['Year', 'Services', 'Time', 'Team'])
    const figures = container.querySelector('[data-slot="case-figures"]') as HTMLElement
    expect(
      within(figures)
        .getAllByRole('definition')
        .map((value) => value.textContent),
    ).toEqual(['3×', '0', '7'])
    expect(screen.getByRole('img', { name: 'The shop on a phone' })).toHaveAttribute('loading', 'eager')
    await expectNoAxeViolations(container)
  })

  it('without a cover, facts or figures is as tall as its words', () => {
    const { container } = render(<CaseHeader client="Mets Trails" title="Trail maps" />)
    const hero = screen.getByRole('region', { name: 'Trail maps' })
    expect(hero).toHaveAttribute('data-cover', 'none')
    expect(hero).not.toHaveClass('hero')
    expect(container.querySelector('dl')).toBeNull()
    expect(screen.queryByRole('img')).toBeNull()
  })
})

describe('an index page', () => {
  it('puts the titles right under the h1 with titleLevel 2, skipping no level', async () => {
    const { container } = render(
      <main>
        <h1>Everything</h1>
        <PostList titleLevel={2} posts={[{ id: 'p', title: 'A post', href: '/p', date: '2027-03-12' }]} />
        <ProjectGrid titleLevel={2} projects={projects.slice(0, 1)} />
        <EventList
          titleLevel={2}
          timeZone="UTC"
          events={[{ id: 'e', title: 'An event', start: '2027-03-12' }]}
        />
        <OpenRoles
          titleLevel={2}
          teams={[{ id: 't', name: 'Shop', roles: [{ id: 'r', title: 'A role', href: '/r' }] }]}
        />
      </main>,
    )
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
      'A post',
      'A shop for a bakery',
      'An event',
      'Shop',
    ])
    await expectNoAxeViolations(container)
  })
})
