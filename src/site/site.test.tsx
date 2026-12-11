import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Mark } from '../foundations/Mark.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { Closing } from './Closing.js'
import { MediaCard } from './MediaCard.js'
import { PhotoHero } from './PhotoHero.js'
import { Section, SectionGroup } from './Section.js'
import { SectionHead } from './SectionHead.js'
import { SiteHeader } from './SiteHeader.js'
import { TimelineList } from './TimelineList.js'

const items = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
]

describe('SiteHeader', () => {
  it('starts with the skip link and names its nav', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <SiteHeader
        brand={{ name: 'Acme', mark: <Mark>A</Mark>, href: '#top' }}
        items={items}
        action={{ label: 'Book a call', href: 'https://cal.example', external: true }}
      />,
    )
    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('opens and closes the menu sheet, Escape returning focus to the button', async () => {
    const user = userEvent.setup()
    render(<SiteHeader brand={{ name: 'Acme' }} items={items} />)
    const toggle = screen.getByRole('button', { name: 'Menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(document.documentElement.style.overflow).toBe('hidden')
    await user.click(screen.getByRole('link', { name: 'About' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('marks the current page', () => {
    render(<SiteHeader brand={{ name: 'Acme' }} items={[{ label: 'Work', href: '/work', current: true }]} />)
    expect(screen.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('Section and SectionHead', () => {
  it('is a labelled region of one or two screens', async () => {
    const { container } = render(
      <Section id="work" split aria-labelledby="work-title">
        <SectionGroup>
          <SectionHead
            id="work-title"
            title="Selected work"
            quiet="Three projects."
            intro="What I built and for whom."
          />
        </SectionGroup>
        <SectionGroup>More</SectionGroup>
      </Section>,
    )
    const section = screen.getByRole('region', { name: /Selected work/ })
    expect(section).toHaveClass('section', 'g2', 'g2m')
    expect(section.style.getPropertyValue('--h')).toBe('2')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Selected work Three projects.')
    await expectNoAxeViolations(container)
  })
})

describe('TimelineList', () => {
  it('lists dated rows with an optional link', async () => {
    const { container } = render(
      <TimelineList
        entries={[
          { when: '2024', text: 'Joined Acme.' },
          { when: '2021', text: 'Shipped Atlas.', link: { label: 'Read the case study', href: '/atlas' } },
        ]}
      />,
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Read the case study' })).toHaveAttribute('href', '/atlas')
    await expectNoAxeViolations(container)
  })
})

describe('PhotoHero', () => {
  it('has the one h1 and a priority photograph', async () => {
    const { container } = render(
      <PhotoHero
        title="Acme, a design studio"
        lead="Brand and product work since 2012."
        photo={{ src: '/hero.jpg', alt: 'The studio at dusk', width: 1600, height: 900 }}
      />,
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Acme, a design studio')
    expect(screen.getByRole('img', { name: 'The studio at dusk' })).toHaveAttribute('loading', 'eager')
    expect(screen.getByRole('region', { name: 'Acme, a design studio' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })
})

describe('MediaCard', () => {
  it('is one link holding a photo and a heading', async () => {
    const { container } = render(
      <MediaCard
        href="https://video.example/atlas"
        external
        aria-label="Watch the Atlas film"
        title="Atlas"
        line="A short film"
        photo={{ src: '/atlas.jpg', alt: '', width: 1600, height: 900 }}
      />,
    )
    const link = screen.getByRole('link', { name: 'Watch the Atlas film' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(within(link).getByRole('heading', { level: 3 })).toHaveTextContent('Atlas')
    await expectNoAxeViolations(container)
  })
})

describe('Closing', () => {
  it('has the close, the link columns and the legal row', async () => {
    const { container } = render(
      <Closing
        title="Have a project in mind?"
        action={{ label: 'Book a call', href: 'https://cal.example', external: true }}
        brand={{ name: 'Acme' }}
        lede="Design studio in Lisbon."
        columns={[
          { title: 'On this page', links: [{ label: 'Work', href: '#work' }] },
          {
            title: 'Elsewhere',
            links: [{ label: 'LinkedIn', href: 'https://linkedin.example', external: true }],
          },
        ]}
        copyright="© 2026 Acme"
      />,
    )
    expect(screen.getByRole('contentinfo')).toHaveAttribute('id', 'contact')
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', 'contact-title')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByText('© 2026 Acme')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })
})
