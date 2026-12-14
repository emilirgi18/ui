import { readFileSync } from 'node:fs'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { ArticleHeader } from './ArticleHeader.js'
import { PostList, type Post } from './PostList.js'
import { Prose } from './Prose.js'

const photo = { src: '/oak.jpg', alt: '', width: 1600, height: 1067 }
const posts: Post[] = [
  {
    id: 'oak',
    title: 'Why we dry oak for two years',
    href: '/blog/oak',
    date: '2026-11-30',
    tag: 'Wood',
    excerpt: 'A plank that dries too fast splits in your kitchen.',
    photo,
  },
  { id: 'oil', title: 'Oil or wax', href: '/blog/oil', date: '2026-11-12', dateLabel: 'Last week', photo },
  { id: 'birch', title: 'Birch from one forest', href: '/blog/birch', date: '2026-09-21' },
]

describe('PostList', () => {
  it('names each card’s link by its title alone, and shows the date in UTC', async () => {
    const { container } = render(<PostList posts={posts} />)
    const list = container.querySelector('[data-slot="post-list"]')
    expect(list).toHaveAttribute('data-layout', 'grid')
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Why we dry oak for two years',
      'Oil or wax',
      'Birch from one forest',
    ])
    expect(screen.getByRole('link', { name: 'Why we dry oak for two years' })).toHaveAttribute(
      'href',
      '/blog/oak',
    )
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3)
    // the tag is text, not a link
    expect(screen.queryByRole('link', { name: 'Wood' })).toBeNull()
    expect(screen.getByText('30 November 2026')).toHaveAttribute('dateTime', '2026-11-30')
    // a label in place of the date keeps the machine-readable date
    expect(screen.getByText('Last week')).toHaveAttribute('dateTime', '2026-11-12')
    expect(container.querySelector('[data-featured]')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('features the first post, and takes the titles’ level', () => {
    const { container } = render(<PostList posts={posts} featured titleLevel={4} locale="en-US" />)
    const cards = container.querySelectorAll('[data-slot="post"]')
    expect(cards[0]).toHaveAttribute('data-featured')
    expect(cards[1]).not.toHaveAttribute('data-featured')
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(3)
    expect(screen.getByText('November 30, 2026')).toBeInTheDocument()
  })

  it('lays the posts out as ruled rows by date, without photos', async () => {
    const { container } = render(<PostList posts={posts} layout="rows" />)
    expect(container.querySelector('[data-slot="post-list"]')).toHaveAttribute('data-layout', 'rows')
    expect(container.querySelector('img')).toBeNull()
    const row = container.querySelector('[data-slot="post"]') as HTMLElement
    expect(within(row).getByRole('link')).toHaveAccessibleName('Why we dry oak for two years')
    expect(within(row).getByText('30 November 2026').tagName).toBe('TIME')
    await expectNoAxeViolations(container)
  })
})

describe('ArticleHeader', () => {
  it('is a hero with one h1, its byline and its cover', async () => {
    const { container } = render(
      <ArticleHeader
        title="Why we dry oak for two years"
        lead="A plank that dries too fast splits in your kitchen."
        tag={{ label: 'Wood', href: '/blog/wood' }}
        author={{ name: 'Liis Kask', href: '/team/liis', photo: { ...photo, width: 400, height: 400 } }}
        date="2026-11-30"
        readingTime="6 min read"
        photo={{ ...photo, alt: 'Oak planks drying in a barn', priority: true }}
      />,
    )
    const hero = screen.getByRole('region', { name: 'Why we dry oak for two years' })
    expect(hero).toHaveAttribute('data-hero', 'article')
    expect(hero).toHaveClass('hero')
    expect(hero).not.toHaveAttribute('data-cover')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Wood' })).toHaveAttribute('href', '/blog/wood')
    expect(screen.getByRole('link', { name: 'Liis Kask' })).toHaveAttribute('href', '/team/liis')
    expect(screen.getByText('30 November 2026')).toHaveAttribute('dateTime', '2026-11-30')
    expect(screen.getByText('6 min read')).toBeInTheDocument()
    // the dots between the byline's parts are not read
    const byline = container.querySelector('[data-slot="byline"] p') as HTMLElement
    expect(byline.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2)
    expect(screen.getByRole('img', { name: 'Oak planks drying in a barn' })).toHaveAttribute(
      'loading',
      'eager',
    )
    await expectNoAxeViolations(container)
  })

  it('without a cover is as tall as its words', () => {
    render(<ArticleHeader title="Oil or wax" author={{ name: 'Jaan Saar' }} date="2026-11-12" />)
    const hero = screen.getByRole('region', { name: 'Oil or wax' })
    expect(hero).toHaveAttribute('data-cover', 'none')
    expect(hero).not.toHaveClass('hero')
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText('Jaan Saar')).toBeInTheDocument()
  })
})

describe('Prose', () => {
  it('is one box around the site’s HTML, a div or an article', () => {
    const { container, rerender } = render(
      <Prose>
        <h2 id="why">Why</h2>
        <p>Text.</p>
      </Prose>,
    )
    const box = container.querySelector('[data-slot="prose"]') as HTMLElement
    expect(box.tagName).toBe('DIV')
    expect(within(box).getByRole('heading', { level: 2 })).toHaveAttribute('id', 'why')
    rerender(<Prose as="article" className="mx-auto" />)
    expect(container.querySelector('[data-slot="prose"]')?.tagName).toBe('ARTICLE')
    expect(container.querySelector('[data-slot="prose"]')).toHaveClass('mx-auto')
  })

  it('styles through :where() only, so a class the site puts inside wins', () => {
    const css = readFileSync('src/styles/site.css', 'utf8')
    const selectors = [...css.matchAll(/^\s*([^{}/]*\[data-slot='prose'\][^{}]*)\{/gm)].flatMap((m) =>
      (m[1] ?? '').split(/,(?![^(]*\))/),
    )
    expect(selectors.length).toBeGreaterThan(20)
    for (const selector of selectors) {
      // take out every :where(…) group, nested parentheses included; what is left must weigh nothing
      let rest = selector
      for (let start = rest.indexOf(':where('); start !== -1; start = rest.indexOf(':where(')) {
        let depth = 0
        let end = start + ':where'.length
        do {
          if (rest[end] === '(') depth++
          if (rest[end] === ')') depth--
          end++
        } while (depth > 0 && end < rest.length)
        rest = rest.slice(0, start) + rest.slice(end)
      }
      expect(rest.replace('::marker', ''), selector).toMatch(/^[\s>+~]*$/)
    }
  })
})
