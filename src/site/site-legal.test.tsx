import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { CookieBar } from './CookieBar.js'
import { OnThisPage, type OnThisPageItem } from './OnThisPage.js'

const items: OnThisPageItem[] = [
  { id: 'keep', label: 'What we keep' },
  { id: 'orders', label: 'Orders', level: 3 },
  { id: 'rights', label: 'Your rights' },
]

function Page({ label }: { label?: string }) {
  return (
    <>
      <OnThisPage items={items} label={label} />
      <h2 id="keep">What we keep</h2>
      <h3 id="orders">Orders</h3>
      <h2 id="rights">Your rights</h2>
    </>
  )
}

/** Where each heading's top is on the screen (jsdom has no layout). */
function place(tops: Record<string, number>) {
  for (const [id, top] of Object.entries(tops)) {
    const heading = document.getElementById(id) as HTMLElement
    heading.getBoundingClientRect = () => ({ top, bottom: top + 32 }) as DOMRect
  }
}

function scrollTo(y: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: y })
  act(() => {
    fireEvent.scroll(window)
    vi.advanceTimersByTime(20) // one frame
  })
}

/** The marked link's text in each of the two lists (the fold and the column). */
const marked = (container: HTMLElement) =>
  [...container.querySelectorAll('a[aria-current="true"]')].map((link) => link.textContent)

describe('OnThisPage', () => {
  // the reading line: 768px high, no header variables in jsdom, so a quarter down is 192px
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'],
    })
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 768 })
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 4000 })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('links to each heading, works without script, and folds below 1024px', () => {
    const { container } = render(<Page />)
    const navs = screen.getAllByRole('navigation', { name: 'On this page' })
    expect(navs).toHaveLength(2)
    // phones and tablets: inside a native details, folded
    const fold = container.querySelector('details') as HTMLDetailsElement
    expect(fold.open).toBe(false)
    expect(within(fold).getByText('On this page', { selector: 'summary' })).toBeInTheDocument()
    expect(fold).toContainElement(navs[0] as HTMLElement)
    expect(fold).toHaveClass('lg:hidden')
    // from 1024px: the column, named by its visible label
    expect(navs[1]).toHaveClass('hidden', 'lg:block')
    expect(within(navs[1] as HTMLElement).getByRole('link', { name: 'Orders' })).toHaveAttribute(
      'href',
      '#orders',
    )
    expect(within(navs[1] as HTMLElement).getByRole('link', { name: 'Orders' })).toHaveClass('pl-8')
    expect(within(navs[1] as HTMLElement).getByRole('link', { name: 'Your rights' })).toHaveClass('pl-4')
  })

  it('takes its name from label', () => {
    render(<Page label="Contents" />)
    expect(screen.getAllByRole('navigation', { name: 'Contents' })).toHaveLength(2)
  })

  it('marks the last heading above the reading line as the page scrolls', () => {
    const { container } = render(<Page />)
    place({ keep: 300, orders: 700, rights: 1200 })
    scrollTo(0)
    expect(marked(container)).toEqual([])
    place({ keep: 100, orders: 500, rights: 1000 })
    scrollTo(200)
    expect(marked(container)).toEqual(['What we keep', 'What we keep'])
    place({ keep: -300, orders: 150, rights: 600 })
    scrollTo(600)
    expect(marked(container)).toEqual(['Orders', 'Orders'])
  })

  it('marks the last item at the page’s end, though its heading never reaches the line', () => {
    const { container } = render(<Page />)
    place({ keep: -900, orders: -400, rights: 500 })
    scrollTo(4000 - 768)
    expect(marked(container)).toEqual(['Your rights', 'Your rights'])
  })

  it('marks a pressed link at once and holds it until the reader scrolls on from where it landed', () => {
    const { container } = render(<Page />)
    document.addEventListener('click', (event) => event.preventDefault(), { once: true })
    place({ keep: 100, orders: 500, rights: 1000 })
    scrollTo(200)
    const [link] = screen.getAllByRole('link', { name: 'Your rights' })
    fireEvent.click(link as HTMLElement)
    expect(marked(container)).toEqual(['Your rights', 'Your rights'])
    // the jump is still moving: held
    scrollTo(900)
    expect(marked(container)).toEqual(['Your rights', 'Your rights'])
    // still for 150ms: it has landed; a small move keeps it
    act(() => {
      vi.advanceTimersByTime(150)
    })
    scrollTo(912)
    expect(marked(container)).toEqual(['Your rights', 'Your rights'])
    // the reader scrolls back up: the line decides again
    place({ keep: -100, orders: 150, rights: 700 })
    scrollTo(600)
    expect(marked(container)).toEqual(['Orders', 'Orders'])
  })
})

describe('CookieBar', () => {
  const policy = { label: 'Cookie policy', href: '/cookies' }

  it('a named region with the text, the policy and two buttons that look the same', async () => {
    const { container } = render(
      <CookieBar action="/consent" policy={policy}>
        We count visits only if you accept.
      </CookieBar>,
    )
    const bar = screen.getByRole('region', { name: 'Cookies' })
    expect(bar).toHaveAttribute('data-slot', 'cookie-bar')
    expect(within(bar).getByText(/We count visits/)).toBeInTheDocument()
    expect(within(bar).getByRole('link', { name: 'Cookie policy' })).toHaveAttribute('href', '/cookies')
    const accept = within(bar).getByRole('button', { name: 'Accept' })
    const reject = within(bar).getByRole('button', { name: 'Reject' })
    expect(accept).toHaveAttribute('type', 'submit')
    expect(accept).toHaveAttribute('name', 'consent')
    expect(accept).toHaveAttribute('value', 'accepted')
    expect(reject).toHaveAttribute('name', 'consent')
    expect(reject).toHaveAttribute('value', 'rejected')
    expect(reject.className).toBe(accept.className)
    // a URL action is a plain post: it works without script
    const form = container.querySelector('form')
    expect(form).toHaveAttribute('action', '/consent')
    expect(form).toHaveAttribute('method', 'post')
    // nothing takes focus when it shows
    expect(document.body).toHaveFocus()
    await expectNoAxeViolations(container)
  })

  it('sends the choice to a function action', async () => {
    const user = userEvent.setup()
    const choices: string[] = []
    render(
      <CookieBar action={(data) => void choices.push(String(data.get('consent')))} label="Cookie choice">
        We count visits only if you accept.
      </CookieBar>,
    )
    expect(screen.getByRole('region', { name: 'Cookie choice' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reject' }))
    await waitFor(() => expect(choices).toEqual(['rejected']))
  })

  it('takes its own words and a get', () => {
    const { container } = render(
      <CookieBar action="/consent" method="get" acceptLabel="Allow counting" rejectLabel="No, thanks">
        We count visits only if you allow it.
      </CookieBar>,
    )
    expect(container.querySelector('form')).toHaveAttribute('method', 'get')
    expect(screen.getByRole('button', { name: 'Allow counting' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'No, thanks' })).toBeInTheDocument()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
