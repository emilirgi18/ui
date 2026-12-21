import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Callout } from './Callout.js'
import { PostPager } from './PostPager.js'
import { Prose } from './Prose.js'

describe('Callout', () => {
  it('is a note with its tone’s title, not a landmark and not announced', async () => {
    const { container } = render(
      <main>
        <Callout>Prices include VAT.</Callout>
        <Callout tone="tip">Book two classes and save.</Callout>
        <Callout tone="warning">The kiln is hot.</Callout>
        <Callout tone="danger" title="Before you fire">
          <p>Dry every piece for a week.</p>
          <p>Wet clay can crack.</p>
        </Callout>
      </main>,
    )
    const notes = screen.getAllByRole('note')
    expect(notes.map((n) => n.dataset.tone)).toEqual(['note', 'tip', 'warning', 'danger'])
    expect(notes.map((n) => n.querySelector('p')?.textContent)).toEqual([
      'Note',
      'Tip',
      'Warning',
      'Before you fire',
    ])
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(container.querySelector('[role=status], [role=alert], [aria-live]')).toBeNull()
    expect(notes[0]!.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    await expectNoAxeViolations(container)
  })
})

describe('Prose’s Markdown alerts', () => {
  it('keeps the markup a Markdown tool writes, inside the prose box', async () => {
    const { container } = render(
      <Prose>
        <p>Before the alert.</p>
        <div className="markdown-alert markdown-alert-warning">
          <p className="markdown-alert-title">Warning</p>
          <p>Glaze needs a second firing.</p>
        </div>
      </Prose>,
    )
    expect(container.querySelector('[data-slot=prose] .markdown-alert-warning')).not.toBeNull()
    await expectNoAxeViolations(container)
  })
})

describe('PostPager', () => {
  it('links the previous and next posts with rel, named by their titles', async () => {
    const { container } = render(
      <PostPager
        previous={{ title: 'Glazes for beginners', href: '/blog/glazes' }}
        next={{ title: 'Our new kiln', href: '/blog/kiln' }}
      />,
    )
    const nav = screen.getByRole('navigation', { name: 'More posts' })
    const [prev, next] = Array.from(nav.querySelectorAll('a'))
    expect(prev).toHaveAttribute('rel', 'prev')
    expect(prev).toHaveAttribute('href', '/blog/glazes')
    expect(prev).toHaveAccessibleName('Previous Glazes for beginners')
    expect(next).toHaveAttribute('rel', 'next')
    expect(next).toHaveAccessibleName('Next Our new kiln')
    await expectNoAxeViolations(container)
  })

  it('keeps a lone next link on its side, takes labels and renders nothing with no links', () => {
    const { container, rerender } = render(
      <PostPager
        next={{ title: 'Our new kiln', href: '/blog/kiln' }}
        labels={{ nav: 'Mehr', next: 'Weiter' }}
      />,
    )
    const link = screen.getByRole('link')
    expect(link.dataset.side).toBe('next')
    expect(link.className).toContain('sm:col-start-2')
    expect(screen.getByRole('navigation', { name: 'Mehr' })).toBeInTheDocument()
    expect(link).toHaveAccessibleName('Weiter Our new kiln')
    rerender(<PostPager />)
    expect(container).toBeEmptyDOMElement()
  })

  it('blocks a javascript: URL', () => {
    render(<PostPager previous={{ title: 'Old', href: 'javascript:alert(1)' }} />)
    expect(screen.getByRole('link').getAttribute('href')).not.toMatch(/alert/)
  })
})
