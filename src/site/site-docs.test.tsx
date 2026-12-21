import { act, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { hydrate } from '../test/hydrate.js'
import { Callout } from './Callout.js'
import { CodeBlock } from './CodeBlock.js'
import { DocsLayout, type DocsNavGroup } from './DocsLayout.js'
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

const nav: DocsNavGroup[] = [
  {
    title: 'Start',
    items: [
      { label: 'Introduction', href: '/docs' },
      {
        label: 'Installing',
        href: '/docs/install',
        items: [
          { label: 'With npm', href: '/docs/install/npm' },
          { label: 'With a script tag', href: '/docs/install/script', badge: 'New' },
        ],
      },
    ],
  },
  {
    title: 'Guides',
    items: [
      { label: 'Counting stock', href: '/docs/counting' },
      {
        label: 'Locations',
        href: '/docs/locations',
        items: [{ label: 'Moving items', href: '/docs/moving' }],
      },
    ],
  },
]

describe('DocsLayout', () => {
  it('marks the current page and keeps its parent open, other nested pages folded', async () => {
    const { container } = render(
      <DocsLayout nav={nav} current="/docs/install/script" aside={<p>On this page</p>}>
        <h1>With a script tag</h1>
      </DocsLayout>,
    )
    // the phone fold and the column hold the same list; CSS shows one
    const navs = screen.getAllByRole('navigation', { name: 'Docs', hidden: true })
    expect(navs).toHaveLength(2)
    for (const n of navs) {
      const current = n.querySelectorAll('[aria-current=page]')
      expect(current).toHaveLength(1)
      expect(current[0]).toHaveAttribute('href', '/docs/install/script')
      expect(current[0]).toHaveTextContent('With a script tagNew')
      const folds = Array.from(n.querySelectorAll('details'))
      expect(folds.map((d) => d.open)).toEqual([true, false])
      expect(folds[0]!.querySelector('summary')).toHaveTextContent('Pages in Installing')
    }
    // each group's list is named by its title, with ids unique on the page
    const lists = container.querySelectorAll('ul[aria-labelledby]')
    const ids = Array.from(lists, (l) => l.getAttribute('aria-labelledby'))
    expect(new Set(ids).size).toBe(ids.length)
    expect(document.getElementById(ids[0]!)).toHaveTextContent('Start')
    // the phone fold says where the reader is
    const fold = container.querySelector('[data-slot=docs-layout] > details > summary')!
    expect(fold).toHaveTextContent('Docs menuWith a script tag')
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('opens a parent whose own page is current, and takes labels', () => {
    render(
      <DocsLayout
        nav={nav}
        current="/docs/locations"
        labels={{ nav: 'Juhend', menu: 'Menüü', pages: 'Lehed:' }}
      >
        <h1>Locations</h1>
      </DocsLayout>,
    )
    const [fold] = screen.getAllByRole('navigation', { name: 'Juhend', hidden: true })
    const folds = Array.from(fold!.querySelectorAll('details'))
    expect(folds.map((d) => d.open)).toEqual([false, true])
    expect(folds[1]!.querySelector('summary')).toHaveTextContent('Lehed: Locations')
    expect(screen.getByText('Menüü')).toBeInTheDocument()
  })

  it('blocks a javascript: URL', () => {
    render(
      <DocsLayout nav={[{ title: 'A', items: [{ label: 'X', href: 'javascript:alert(1)' }] }]}>
        <p>Page</p>
      </DocsLayout>,
    )
    for (const a of document.querySelectorAll('a')) expect(a.getAttribute('href')).not.toMatch(/alert/)
  })
})

describe('CodeBlock', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>()
  const realClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  afterEach(() => {
    writeText.mockReset()
    if (realClipboard) Object.defineProperty(navigator, 'clipboard', realClipboard)
    else delete (navigator as { clipboard?: unknown }).clipboard
    // the stubs below sit on HTMLElement; Element's own getters come back once they go
    const own = HTMLElement.prototype as unknown as { scrollWidth?: number; clientWidth?: number }
    delete own.scrollWidth
    delete own.clientWidth
    vi.useRealTimers()
  })
  const clipboard = (value: unknown) =>
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value })

  it('shows the title, the language and the code; named by its title', async () => {
    const { container } = render(<CodeBlock title="stock.ts" language="ts" code={'const n = 1\n'} />)
    const figure = container.querySelector('figure')!
    expect(figure).toHaveAttribute('data-language', 'ts')
    expect(screen.getByRole('figure', { name: 'stock.ts' })).toBe(figure)
    expect(figure.querySelector('pre code')).toHaveTextContent('const n = 1')
    // it fits: no region, no tab stop
    expect(figure.querySelector('pre')).not.toHaveAttribute('tabindex')
    expect(screen.queryByRole('region')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('copies the code, says "Copied" for two seconds and announces it', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    writeText.mockResolvedValue()
    // user-event puts its own clipboard on navigator; ours goes on after it
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    clipboard({ writeText })
    render(<CodeBlock code="npm install ladu" language="sh" />)
    await user.click(screen.getByRole('button', { name: 'Copy' }))
    expect(writeText).toHaveBeenCalledWith('npm install ladu')
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Copied')
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('copies the text the HTML shows, and says so when the clipboard refuses', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    const user = userEvent.setup()
    clipboard({ writeText })
    render(<CodeBlock html={'<span class="k">const</span> n = <span>1</span>'} labels={{ failed: 'Nope' }} />)
    expect(document.querySelector('code span.k')).toHaveTextContent('const')
    await user.click(screen.getByRole('button', { name: 'Copy' }))
    expect(writeText).toHaveBeenCalledWith('const n = 1')
    expect(screen.getByRole('status')).toHaveTextContent('Nope')
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument()
  })

  it('takes focus as a named region when the code overflows', async () => {
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, get: () => 900 })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 300 })
    const { container, rerender } = render(<CodeBlock language="ts" code="const a = 'a very long line'" />)
    const region = screen.getByRole('region', { name: 'ts code' })
    expect(region.tagName).toBe('PRE')
    expect(region).toHaveAttribute('tabindex', '0')
    await expectNoAxeViolations(container)
    rerender(<CodeBlock title="a.ts" code="const a = 1" />)
    expect(screen.getByRole('region', { name: 'a.ts' })).toBeInTheDocument()
  })

  it('holds the button’s place in the server’s HTML and swaps it in cleanly', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    let before = ''
    const page = await hydrate(<CodeBlock title="a.sh" code="npm install ladu" />, (p) => {
      before = p.innerHTML
    })
    expect(before).not.toContain('<button')
    expect(before).toMatch(/<span aria-hidden="true" class="[^"]*invisible[^"]*">Copy<\/span>/)
    expect(within(page).getByRole('button', { name: 'Copy' })).toBeInTheDocument()
    expect(errors).not.toHaveBeenCalled()
    errors.mockRestore()
  })

  it('wraps long lines when asked', () => {
    render(<CodeBlock code="x" wrap />)
    const pre = document.querySelector('pre')!
    expect(pre).toHaveAttribute('data-wrap', 'true')
    expect(pre.className).toContain('whitespace-pre-wrap')
  })
})

describe('copyText', () => {
  it('is false with no clipboard', async () => {
    const { copyText } = await import('../lib/copy.js')
    const real = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
    expect(await copyText('a')).toBe(false)
    if (real) Object.defineProperty(navigator, 'clipboard', real)
  })
})
