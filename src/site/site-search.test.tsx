import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { hydrate, type } from '../test/hydrate.js'
import { searchUrl } from './search-dialog.js'
import { SearchResults, type SearchHit } from './SearchResults.js'
import { SearchTrigger, SiteSearch } from './SiteSearch.js'

const hits: SearchHit[] = [
  {
    title: 'Glazes for beginners',
    href: '/help/glazes',
    path: 'Firing',
    excerpt: 'A glaze is glass on clay.',
  },
  { title: 'When is my piece fired?', href: '/help/fired', excerpt: 'Glazed pieces take a week.' },
]

describe('SearchResults', () => {
  it('counts the results, links each and marks the query’s words', async () => {
    const { container } = render(<SearchResults query="glaze" hits={hits} total={12} />)
    expect(screen.getByRole('status')).toHaveTextContent('12 results for “glaze”')
    const links = screen.getAllByRole('link')
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/help/glazes', '/help/fired'])
    expect(screen.getByRole('heading', { level: 2, name: 'Glazes for beginners' })).toBeInTheDocument()
    expect(Array.from(container.querySelectorAll('mark'), (m) => m.textContent)).toEqual([
      'Glaze',
      'glaze',
      'Glaze',
    ])
    expect(screen.getByText('Firing')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('says when nothing was found, with the app’s suggestions, and keeps the pagination', () => {
    render(
      <SearchResults
        query="kiln"
        hits={[]}
        empty={<p>Try “glaze” or “class”.</p>}
        pagination={<nav aria-label="Pages" />}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('No results for “kiln”')
    expect(screen.getByText('Try “glaze” or “class”.')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Pages' })).toBeInTheDocument()
  })

  it('formats the count in the locale, takes labels, and blocks javascript: URLs', () => {
    render(
      <SearchResults
        query="Glasur"
        hits={[{ title: 'Evil', href: 'javascript:alert(1)' }]}
        total={1200}
        locale="de-DE"
        labels={{ results: { one: '{n} Treffer für „{query}“', other: '{n} Treffer für „{query}“' } }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('1.200 Treffer für „Glasur“')
    expect(screen.getByRole('link').getAttribute('href')).not.toMatch(/alert/)
  })

  it('says nothing before a search', () => {
    render(<SearchResults query="" hits={[]} empty={<p>Suggestions</p>} />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(screen.queryByText('Suggestions')).toBeNull()
  })
})

describe('searchUrl', () => {
  it('adds the query, keeping a query string and a hash', () => {
    expect(searchUrl('/search', 'q', 'crème & glaze')).toBe('/search?q=cr%C3%A8me%20%26%20glaze')
    expect(searchUrl('/search?lang=et', 'q', 'a')).toBe('/search?lang=et&q=a')
    expect(searchUrl('/search#top', 'q', 'a')).toBe('/search?q=a#top')
  })
})

/** An onSearch whose answers the test settles by hand, in any order. */
function controlled() {
  const calls: {
    query: string
    signal: AbortSignal
    resolve: (h: SearchHit[]) => void
    reject: (e: unknown) => void
  }[] = []
  const onSearch = vi.fn(
    (query: string, signal: AbortSignal) =>
      new Promise<SearchHit[]>((resolve, reject) => {
        calls.push({ query, signal, resolve, reject })
      }),
  )
  return { onSearch, calls }
}

describe('SiteSearch', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => vi.useRealTimers())
  const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

  it('is a GET form to the search page, with no dialog without onSearch', async () => {
    const user = setup()
    const { container } = render(<SiteSearch action="/search" defaultValue="glaze" />)
    const form = screen.getByRole('search')
    expect(form).toHaveAttribute('action', '/search')
    expect(form).toHaveAttribute('method', 'get')
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveAttribute('name', 'q')
    expect(screen.getByRole('searchbox')).toHaveValue('glaze')
    await user.keyboard('{Control>}k{/Control}')
    expect(screen.queryByRole('dialog')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('opens the dialog with Ctrl+K and with /, holding what the box holds', async () => {
    const user = setup()
    const { onSearch } = controlled()
    render(<SiteSearch action="/search" onSearch={onSearch} />)
    await user.type(screen.getByRole('searchbox'), 'glaze')
    // `/` typed in a field is text, not the shortcut
    await user.keyboard('/')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('searchbox')).toHaveValue('glaze/')
    await user.clear(screen.getByRole('searchbox'))
    await user.type(screen.getByRole('searchbox'), 'glaze')
    await user.keyboard('{Control>}k{/Control}')
    const dialog = await screen.findByRole('dialog', { name: 'Search' })
    const field = within(dialog).getByRole('searchbox')
    expect(field).toHaveValue('glaze')
    expect(field).toHaveFocus()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    // `/` outside a field
    act(() => (document.activeElement as HTMLElement).blur())
    await user.keyboard('/')
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('shows results after a pause, marks them, and links to all results', async () => {
    const user = setup()
    const { onSearch, calls } = controlled()
    render(<SiteSearch action="/search" onSearch={onSearch} />)
    await user.keyboard('{Control>}k{/Control}')
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByRole('searchbox'), 'glaze')
    // nothing asked until the typing pauses for 150 ms
    expect(onSearch).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(150))
    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(calls[0]!.query).toBe('glaze')
    await act(async () => calls[0]!.resolve(hits))
    expect(within(dialog).getByRole('status')).toHaveTextContent('2 results for “glaze”')
    const links = within(dialog).getAllByRole('link')
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/help/glazes',
      '/help/fired',
      '/search?q=glaze',
    ])
    expect(links[2]).toHaveTextContent('See all results for “glaze”')
    expect(dialog.querySelectorAll('mark')).toHaveLength(3)
    await expectNoAxeViolations(dialog)
  })

  it('lets the newest query win: a slow first answer never replaces a fast second', async () => {
    const user = setup()
    const { onSearch, calls } = controlled()
    render(<SiteSearch action="/search" onSearch={onSearch} />)
    await user.keyboard('{Control>}k{/Control}')
    const dialog = await screen.findByRole('dialog')
    const field = within(dialog).getByRole('searchbox')
    await user.type(field, 'gl')
    act(() => vi.advanceTimersByTime(150))
    await user.type(field, 'aze')
    act(() => vi.advanceTimersByTime(150))
    expect(calls.map((c) => c.query)).toEqual(['gl', 'glaze'])
    expect(calls[0]!.signal.aborted).toBe(true)
    await act(async () => calls[1]!.resolve(hits.slice(0, 1)))
    await act(async () => calls[0]!.resolve(hits))
    expect(within(dialog).getByRole('status')).toHaveTextContent('1 result for “glaze”')
    expect(within(dialog).getAllByRole('link')).toHaveLength(2)
  })

  it('says "Searching…" when an answer is slow, and when search fails or finds nothing', async () => {
    const user = setup()
    const { onSearch, calls } = controlled()
    render(<SiteSearch action="/search" onSearch={onSearch} />)
    await user.keyboard('{Control>}k{/Control}')
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByRole('searchbox'), 'kiln')
    // asked after 150 ms; "Searching…" only once the answer takes 400
    act(() => vi.advanceTimersByTime(300))
    expect(within(dialog).getByRole('status')).toBeEmptyDOMElement()
    act(() => vi.advanceTimersByTime(150))
    expect(within(dialog).getByRole('status')).toHaveTextContent('Searching…')
    await act(async () => calls[0]!.reject(new Error('down')))
    expect(within(dialog).getByRole('status')).toHaveTextContent('Search isn’t working right now')
    await user.type(within(dialog).getByRole('searchbox'), 's')
    act(() => vi.advanceTimersByTime(150))
    await act(async () => calls[1]!.resolve([]))
    expect(within(dialog).getByRole('status')).toHaveTextContent('No results for “kilns”')
    expect(within(dialog).getByRole('link', { name: 'See all results for “kilns”' })).toBeInTheDocument()
  })

  it('moves with the arrow keys and types back into the field', async () => {
    const user = setup()
    const { onSearch, calls } = controlled()
    render(<SiteSearch action="/search" onSearch={onSearch} />)
    await user.keyboard('{Control>}k{/Control}')
    const dialog = await screen.findByRole('dialog')
    const field = within(dialog).getByRole('searchbox')
    await user.type(field, 'glaze')
    act(() => vi.advanceTimersByTime(150))
    await act(async () => calls[0]!.resolve(hits))
    const links = within(dialog).getAllByRole('link')
    await user.keyboard('{ArrowDown}')
    expect(links[0]).toHaveFocus()
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(links[2]).toHaveFocus()
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}')
    expect(field).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    await user.keyboard('s')
    expect(field).toHaveFocus()
    expect(field).toHaveValue('glazes')
  })

  it('aborts the search when it closes, and closes on a result’s plain click', async () => {
    const user = setup()
    const { onSearch, calls } = controlled()
    render(<SiteSearch action="/search" onSearch={onSearch} />)
    await user.keyboard('{Control>}k{/Control}')
    let dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByRole('searchbox'), 'glaze')
    act(() => vi.advanceTimersByTime(150))
    await user.click(within(dialog).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(calls[0]!.signal.aborted).toBe(true)

    await user.keyboard('{Control>}k{/Control}')
    dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByRole('searchbox'), 'glaze')
    act(() => vi.advanceTimersByTime(150))
    await act(async () => calls[1]!.resolve(hits))
    const link = within(dialog).getAllByRole('link')[0]!
    link.addEventListener('click', (e) => e.preventDefault())
    fireEvent.click(link, { ctrlKey: true })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(link)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})

describe('SearchTrigger', () => {
  it('is a button with its shortcut once the page runs, opening one dialog with SiteSearch on the page', async () => {
    const user = userEvent.setup()
    const { onSearch } = controlled()
    const { container } = render(
      <>
        <header>
          <SearchTrigger action="/search" onSearch={onSearch} />
        </header>
        <main>
          <SiteSearch action="/search" onSearch={onSearch} />
        </main>
      </>,
    )
    const trigger = screen.getByRole('button', { name: 'Search' })
    expect(trigger).toHaveAttribute('aria-keyshortcuts', 'Control+K')
    expect(trigger).toHaveTextContent('CtrlK')
    await expectNoAxeViolations(container)
    await user.click(trigger)
    expect(await screen.findAllByRole('dialog')).toHaveLength(1)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    act(() => (document.activeElement as HTMLElement).blur())
    await user.keyboard('{Control>}k{/Control}')
    expect(await screen.findAllByRole('dialog')).toHaveLength(1)
  })

  it('stays a link to the search page without onSearch, and can be the icon alone', () => {
    render(<SearchTrigger action="/search" compact labels={{ search: 'Otsi' }} />)
    const link = screen.getByRole('link', { name: 'Otsi' })
    expect(link).toHaveAttribute('href', '/search')
    expect(link.querySelector('.sr-only')).toHaveTextContent('Otsi')
  })
})

describe('before the script', () => {
  it('keeps what was typed in the box, and the dialog opens with it', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { onSearch } = controlled()
    const page = await hydrate(
      <>
        <SearchTrigger action="/search" onSearch={onSearch} />
        <SiteSearch action="/search" onSearch={onSearch} />
      </>,
      (p) => {
        // the server's trigger is a link to the search page
        expect(p.querySelector('a[data-slot=search-trigger]')).toHaveAttribute('href', '/search')
        type(p.querySelector('input'), 'glaze')
      },
    )
    expect(page.querySelector('input')).toHaveValue('glaze')
    expect(within(page).getByRole('button', { name: 'Search' })).toBeInTheDocument()
    const user = userEvent.setup()
    await user.keyboard('{Control>}k{/Control}')
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('searchbox')).toHaveValue('glaze')
    expect(errors).not.toHaveBeenCalled()
    errors.mockRestore()
  })

  it('keeps the focus of a visitor who tabbed to the trigger while the page loaded', async () => {
    const { onSearch } = controlled()
    const page = await hydrate(<SearchTrigger action="/search" onSearch={onSearch} />, (p) => {
      p.querySelector<HTMLAnchorElement>('a[data-slot=search-trigger]')!.focus()
    })
    const button = within(page).getByRole('button', { name: 'Search' })
    expect(button).toHaveFocus()
  })

  it('leaves the focus where it was when the trigger did not have it', async () => {
    const { onSearch } = controlled()
    const before = document.createElement('input')
    document.body.append(before)
    const page = await hydrate(<SearchTrigger action="/search" onSearch={onSearch} />, () => before.focus())
    expect(within(page).getByRole('button', { name: 'Search' })).not.toHaveFocus()
    expect(before).toHaveFocus()
    before.remove()
  })
})
