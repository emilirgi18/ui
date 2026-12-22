import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { hydrate, type } from '../test/hydrate.js'
import { CookieBar } from './CookieBar.js'
import { CookieSettings, type CookieCategory } from './CookieSettings.js'
import { Helpful } from './Helpful.js'
import { LanguageSwitch, type Language } from './LanguageSwitch.js'
import { Share } from './Share.js'
import { shareLinks } from './share-links.js'
import { SiteHeader } from './SiteHeader.js'
import { TagFilter } from './TagFilter.js'
import { ThemeSwitch } from './ThemeSwitch.js'

const html = document.documentElement
afterEach(() => {
  html.removeAttribute('data-theme')
  history.replaceState(null, '', '/')
})

describe('ThemeSwitch', () => {
  it('shows the choice at once, tells the app, and marks the pressed button', async () => {
    const user = userEvent.setup()
    const changed = vi.fn()
    const { container } = render(<ThemeSwitch onChange={changed} />)
    const group = screen.getByRole('group', { name: 'Theme' })
    const [system, light, dark] = within(group).getAllByRole('button')
    expect(system).toHaveAccessibleName('System')
    expect(system).toHaveAttribute('aria-pressed', 'true')
    expect(dark).toHaveAttribute('type', 'button')
    await user.click(dark!)
    expect(html).toHaveAttribute('data-theme', 'dark')
    expect(changed).toHaveBeenCalledWith('dark')
    expect(dark).toHaveAttribute('aria-pressed', 'true')
    expect(system).toHaveAttribute('aria-pressed', 'false')
    await user.click(light!)
    expect(html).toHaveAttribute('data-theme', 'light')
    await expectNoAxeViolations(container)
  })

  it('posts the choice as a form with an action, before the script and after', async () => {
    const out = renderToString(
      <ThemeSwitch action="/theme" formFields={<input type="hidden" name="back" value="/docs" />} />,
    )
    expect(out).toMatch(/<form[^>]* action="\/theme"[^>]* method="post"/)
    expect(out).toMatch(/<button type="submit" value="dark"[^>]* name="theme"/)
    expect(out).toContain('name="back"')

    const user = userEvent.setup()
    const posted = vi.fn<(data: FormData) => void>()
    const changed = vi.fn()
    render(<ThemeSwitch action={posted} onChange={changed} />)
    await user.click(screen.getByRole('button', { name: 'Light' }))
    expect(html).toHaveAttribute('data-theme', 'light')
    expect(changed).toHaveBeenCalledWith('light')
    await vi.waitFor(() => expect(posted).toHaveBeenCalledTimes(1))
    expect(posted.mock.calls[0]![0].get('theme')).toBe('light')
  })

  it('shows what the app holds, and starts from the page’s theme when given nothing', () => {
    const { rerender } = render(<ThemeSwitch value="dark" />)
    expect(html).toHaveAttribute('data-theme', 'dark')
    rerender(<ThemeSwitch value="light" />)
    expect(html).toHaveAttribute('data-theme', 'light')
    expect(screen.getByRole('button', { name: 'Light' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('starts from the page’s data-theme, on `target` when given, and can be the icons alone', () => {
    html.setAttribute('data-theme', 'dark')
    const { unmount } = render(<ThemeSwitch compact />)
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Dark' }).querySelector('.sr-only')).toHaveTextContent('Dark')
    unmount()

    const preview = document.createElement('div')
    preview.id = 'preview'
    document.body.append(preview)
    render(<ThemeSwitch target="#preview" labels={{ dark: 'Tume' }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Tume' }))
    expect(preview).toHaveAttribute('data-theme', 'dark')
    expect(html).toHaveAttribute('data-theme', 'dark')
    preview.remove()
  })
})

const languages: Language[] = [
  { label: 'Eesti', lang: 'et', href: '/et/kursused' },
  { label: 'English (UK)', lang: 'en-GB', href: '/en/classes', current: true },
  { label: 'Suomi', lang: 'fi', href: 'javascript:alert(1)' },
]

describe('LanguageSwitch', () => {
  it('is a disclosure whose links name each language in its own words', async () => {
    const { container } = render(<LanguageSwitch languages={languages} />)
    const box = container.querySelector('details')!
    const summary = box.querySelector('summary')!
    expect(summary).toHaveTextContent('LanguageEnglish (UK)')
    expect(summary.querySelector('[lang="en-GB"]')).toHaveTextContent('English (UK)')
    const et = within(box).getByRole('link', { name: 'Eesti', hidden: true })
    expect(et).toHaveAttribute('hreflang', 'et')
    expect(et).toHaveAttribute('lang', 'et')
    expect(within(box).getByRole('link', { name: 'English (UK)', hidden: true })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(box).getByRole('link', { name: 'Suomi', hidden: true }).getAttribute('href')).not.toMatch(
      /alert/,
    )
    box.open = true
    await expectNoAxeViolations(container)
  })

  it('closes on Escape, keeping the key from what holds it, and on a press outside', () => {
    const outer = vi.fn()
    document.addEventListener('keydown', outer)
    const { container } = render(
      <>
        <LanguageSwitch languages={languages} />
        <p>Elsewhere</p>
      </>,
    )
    const box = container.querySelector('details')!
    box.open = true
    const link = within(box).getAllByRole('link')[0]!
    link.focus()
    fireEvent.keyDown(link, { key: 'Escape' })
    expect(box.open).toBe(false)
    expect(box.querySelector('summary')).toHaveFocus()
    expect(outer).not.toHaveBeenCalled()
    document.removeEventListener('keydown', outer)

    box.open = true
    fireEvent.pointerDown(link)
    expect(box.open).toBe(true)
    fireEvent.pointerDown(screen.getByText('Elsewhere'))
    expect(box.open).toBe(false)
  })

  it('lists the links in a row for a footer or a phone menu', async () => {
    const { container } = render(
      <LanguageSwitch variant="list" languages={languages} labels={{ language: 'Keel' }} />,
    )
    const list = screen.getByRole('list', { name: 'Keel' })
    expect(within(list).getAllByRole('link')).toHaveLength(3)
    expect(container.querySelector('details')).toBeNull()
    await expectNoAxeViolations(container)
  })
})

describe('SiteHeader menuEnd', () => {
  it('draws it at the end of the menu, under 1024px only, and nothing by default', () => {
    const items = [{ label: 'Classes', href: '/classes' }]
    const { rerender } = render(
      <SiteHeader
        brand={{ name: 'Savi' }}
        items={items}
        menuEnd={<LanguageSwitch variant="list" languages={languages} />}
      />,
    )
    const end = document.querySelector('[data-slot="menu-end"]')!
    expect(end).toHaveClass('lg:hidden')
    expect(screen.getByRole('navigation', { name: 'Main' })).toContainElement(end as HTMLElement)
    rerender(<SiteHeader brand={{ name: 'Savi' }} items={items} />)
    expect(document.querySelector('[data-slot="menu-end"]')).toBeNull()
  })
})

const categories: CookieCategory[] = [
  { id: 'needed', label: 'Needed', description: 'Your basket and sign-in.', required: true },
  { id: 'analytics', label: 'Analytics', description: 'Which pages people read.' },
  { id: 'ads', label: 'Advertising' },
]

describe('CookieSettings', () => {
  // An app with a React action: React resets the form after it, to the `value` it passes back.
  function CookiePage({ fails = false }: { fails?: boolean }) {
    const [value, setValue] = useState<string[]>([])
    const [message, setMessage] = useState<string>()
    return (
      <CookieSettings
        categories={categories}
        value={value}
        message={message}
        action={async (data: FormData) => {
          const intent = data.get('intent')
          const chosen = data.getAll('cookies') as string[]
          // saved or not, the README's recipe passes back what the visitor chose
          setValue(intent === 'accept' ? ['analytics', 'ads'] : intent === 'reject' ? [] : chosen)
          setMessage(fails ? 'Could not save' : 'Saved')
        }}
      />
    )
  }
  const switches = () =>
    (screen.getAllByRole('switch') as HTMLInputElement[]).map((s) => `${s.value}:${s.checked}`).join(' ')

  it('shows what a React action saved: Accept all, a Save, Reject all', async () => {
    const user = userEvent.setup()
    render(<CookiePage />)
    await user.click(screen.getByRole('button', { name: 'Accept all' }))
    await waitFor(() => expect(switches()).toBe('analytics:true ads:true'))
    await user.click(screen.getByRole('switch', { name: /Advertising/ }))
    await user.click(screen.getByRole('button', { name: 'Save choices' }))
    await waitFor(() => expect(switches()).toBe('analytics:true ads:false'))
    await user.click(screen.getByRole('button', { name: 'Reject all' }))
    await waitFor(() => expect(switches()).toBe('analytics:false ads:false'))
  })

  it("keeps the visitor's switches when saving fails and the app passes them back", async () => {
    const user = userEvent.setup()
    render(<CookiePage fails />)
    await user.click(screen.getByRole('switch', { name: /Analytics/ }))
    await user.click(screen.getByRole('button', { name: 'Save choices' }))
    await screen.findByText('Could not save')
    expect(switches()).toBe('analytics:true ads:false')
  })

  it('shows each kind, a switch for the optional ones, and the saved choice', async () => {
    const { container } = render(
      <CookieSettings categories={categories} value={['analytics']} action="/cookies" />,
    )
    expect(screen.getByText('Always on')).toBeInTheDocument()
    const switches = screen.getAllByRole('switch')
    expect(switches).toHaveLength(2)
    expect(switches[0]).toHaveAccessibleName('Analytics')
    expect(switches[0]).toHaveAccessibleDescription('Which pages people read.')
    expect(switches[0]).toBeChecked()
    expect(switches[1]).not.toBeChecked()
    expect(container.querySelector('form')).toHaveAttribute('method', 'post')
    await expectNoAxeViolations(container)
  })

  it('posts the intent and every chosen id', async () => {
    const user = userEvent.setup()
    const posted = vi.fn<(data: FormData) => void>()
    render(
      <CookieSettings
        categories={categories}
        action={posted}
        formFields={<input type="hidden" name="t" value="1" />}
      />,
    )
    await user.click(screen.getByRole('switch', { name: 'Advertising' }))
    await user.click(screen.getByRole('switch', { name: 'Analytics' }))
    await user.click(screen.getByRole('button', { name: 'Save choices' }))
    await vi.waitFor(() => expect(posted).toHaveBeenCalledTimes(1))
    const data = posted.mock.calls[0]![0]
    expect(data.get('intent')).toBe('save')
    expect(data.getAll('cookies')).toEqual(['analytics', 'ads'])
    expect(data.get('t')).toBe('1')
    await user.click(screen.getByRole('button', { name: 'Reject all' }))
    await vi.waitFor(() => expect(posted).toHaveBeenCalledTimes(2))
    expect(posted.mock.calls[1]![0].get('intent')).toBe('reject')
  })

  it('says the app’s answer, as an alert when it failed', () => {
    const { rerender } = render(<CookieSettings categories={categories} action="/c" message="Saved" />)
    expect(screen.getByRole('status')).toHaveTextContent('Saved')
    rerender(<CookieSettings categories={categories} action="/c" message="Couldn’t save" tone="danger" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t save')
  })

  it('keeps a switch turned before the script', async () => {
    const page = await hydrate(<CookieSettings categories={categories} action="/c" />, (p) => {
      p.querySelector<HTMLInputElement>('input[value="ads"]')!.checked = true
    })
    expect(page.querySelector<HTMLInputElement>('input[value="ads"]')!.checked).toBe(true)
  })
})

describe('CookieBar settings', () => {
  it('links to the settings page after the buttons, and changes nothing without it', () => {
    const { container, rerender } = render(<CookieBar action="/c">We use cookies.</CookieBar>)
    // the form sits where it always did, beside the words
    expect(container.querySelector('form')!.previousElementSibling!.tagName).toBe('P')
    expect(container.querySelector('a')).toBeNull()
    rerender(
      <CookieBar action="/c" settings={{ label: 'Choose cookies', href: '/cookies' }}>
        We use cookies.
      </CookieBar>,
    )
    const link = screen.getByRole('link', { name: 'Choose cookies' })
    expect(link).toHaveAttribute('href', '/cookies')
    // a touch target beside the buttons, not a link in running text
    expect(link).toHaveClass('pointer-coarse:min-h-11')
  })
})

describe('Share', () => {
  const links = shareLinks({ url: 'https://savi.example/glazes', title: 'Glazes' })

  it('sends plain links before the script, each named for where it shares', () => {
    const out = renderToString(<Share url="https://savi.example/glazes" title="Glazes" links={links} />)
    expect(out).not.toContain('<button')
    render(<Share url="https://savi.example/glazes" title="Glazes" links={links.slice(0, 2)} />)
    const email = screen.getByRole('link', { name: 'Share by email' })
    expect(email).not.toHaveAttribute('target')
    const linkedin = screen.getByRole('link', { name: 'Share on LinkedIn' })
    expect(linkedin).toHaveAttribute('target', '_blank')
    expect(linkedin).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('copies the link and says so, or says it could not', async () => {
    const user = userEvent.setup()
    const write = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: write }, configurable: true })
    const { container } = render(<Share url="https://savi.example/glazes" title="Glazes" />)
    await user.click(screen.getByRole('button', { name: 'Copy link' }))
    expect(write).toHaveBeenCalledWith('https://savi.example/glazes')
    expect(screen.getByRole('status')).toHaveTextContent('Link copied')
    expect(screen.getByRole('button', { name: 'Link copied' })).toBeInTheDocument()
    write.mockRejectedValue(new Error('denied'))
    await user.click(screen.getByRole('button', { name: 'Link copied' }))
    expect(screen.getByRole('status')).toHaveTextContent('Could not copy')
    await expectNoAxeViolations(container)
  })

  it('offers the share sheet only where the browser has one', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Share url="https://savi.example/a" title="A" />)
    expect(screen.queryByRole('button', { name: 'Share…' })).toBeNull()
    unmount()
    const share = vi.fn().mockRejectedValue(new DOMException('closed', 'AbortError'))
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })
    render(<Share url="https://savi.example/a" title="A" />)
    await user.click(screen.getByRole('button', { name: 'Share…' }))
    expect(share).toHaveBeenCalledWith({ url: 'https://savi.example/a', title: 'A' })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    delete (navigator as { share?: unknown }).share
  })
})

describe('Helpful', () => {
  it("posts the app's formFields with the answer and with the comment", () => {
    const token = <input type="hidden" name="csrf" value="t" />
    for (const ui of [
      <Helpful key="ask" page="glazes" action="/helpful" formFields={token} />,
      <Helpful key="comment" page="glazes" action="/helpful" formFields={token} answered="no" comment />,
    ]) {
      const out = renderToString(ui)
      expect(out).toMatch(/<form[^>]*>[\s\S]*name="csrf"[\s\S]*<\/form>/)
    }
  })

  it('asks, and posts the answer with the page', async () => {
    const user = userEvent.setup()
    const posted = vi.fn<(data: FormData) => void>()
    const { container } = render(<Helpful page="glazes" action={posted} />)
    const group = screen.getByRole('group', { name: 'Was this helpful?' })
    await expectNoAxeViolations(container)
    await user.click(within(group).getByRole('button', { name: 'No' }))
    await vi.waitFor(() => expect(posted).toHaveBeenCalledTimes(1))
    const data = posted.mock.calls[0]![0]
    expect(data.get('page')).toBe('glazes')
    expect(data.get('helpful')).toBe('no')
  })

  it('thanks the visitor once answered, moving focus there, and can ask for a comment', async () => {
    const { rerender } = render(<Helpful page="glazes" action="/helpful" />)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    rerender(<Helpful page="glazes" action="/helpful" answered="yes" />)
    expect(screen.queryByRole('group')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Thanks for telling us')
    expect(screen.getByRole('status')).toHaveFocus()
  })

  it('offers a comment field after the answer, posting it with the answer', async () => {
    const user = userEvent.setup()
    const posted = vi.fn<(data: FormData) => void>()
    const { rerender, container } = render(<Helpful page="glazes" action={posted} comment />)
    expect(screen.queryByRole('textbox')).toBeNull()
    rerender(<Helpful page="glazes" action={posted} comment answered="no" />)
    const field = screen.getByRole('textbox', { name: 'What was missing?' })
    expect(field).toHaveFocus()
    await user.type(field, 'The firing times')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await vi.waitFor(() => expect(posted).toHaveBeenCalledTimes(1))
    const data = posted.mock.calls[0]![0]
    expect(data.get('helpful')).toBe('no')
    expect(data.get('comment')).toBe('The firing times')
    expect(data.get('page')).toBe('glazes')
    await expectNoAxeViolations(container)
  })

  it('shows a failed answer as an alert', () => {
    render(<Helpful page="glazes" action="/h" message="Couldn’t send" tone="danger" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t send')
  })

  it('keeps a comment typed before the script', async () => {
    const page = await hydrate(<Helpful page="glazes" action="/h" comment answered="no" />, (p) =>
      type(p.querySelector('textarea'), 'Firing times'),
    )
    expect(page.querySelector('textarea')).toHaveValue('Firing times')
  })
})

describe('TagFilter onChange', () => {
  const tags = [
    { id: 'print', label: 'Print', href: '/work/print' },
    { id: 'web', label: 'Web', href: '/work/web' },
  ]
  const all = { label: 'All work', href: '/work' }

  it('changes nothing without it: links, no status', () => {
    const { container } = render(<TagFilter tags={tags} all={all} current="web" />)
    expect(container.querySelector('[role="status"]')).toBeNull()
    expect(screen.getByRole('link', { name: 'Web' })).toHaveAttribute('aria-current', 'page')
  })

  it('filters in place on a plain click, with the address and Back and Forward', async () => {
    const user = userEvent.setup()
    const changed = vi.fn()
    history.replaceState({ app: 1 }, '', '/work')
    const { rerender } = render(
      <TagFilter tags={tags} all={all} onChange={changed} resultsLabel="12 projects" />,
    )
    expect(history.state).toEqual({ app: 1, tagFilter: '' })
    await user.click(screen.getByRole('link', { name: 'Web' }))
    expect(changed).toHaveBeenLastCalledWith('web')
    expect(location.pathname).toBe('/work/web')
    expect(history.state).toEqual({ app: 1, tagFilter: 'web' })
    expect(screen.getByRole('link', { name: 'Web' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'All work' })).not.toHaveAttribute('aria-current')
    rerender(<TagFilter tags={tags} all={all} onChange={changed} resultsLabel="4 projects" />)
    expect(screen.getByRole('status')).toHaveTextContent('4 projects')

    // Back: the entry this page started on
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { app: 1, tagFilter: '' } }))
    })
    expect(changed).toHaveBeenLastCalledWith(undefined)
    expect(screen.getByRole('link', { name: 'All work' })).toHaveAttribute('aria-current', 'page')
    // an entry that isn't ours: left alone
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate', { state: { other: true } }))
    })
    expect(changed).toHaveBeenCalledTimes(2)
  })

  it('lets a modified click open the page as a link would', () => {
    const changed = vi.fn()
    render(<TagFilter tags={tags} all={all} onChange={changed} />)
    const web = screen.getByRole('link', { name: 'Web' })
    const opened = fireEvent.click(web, { ctrlKey: true })
    expect(opened).toBe(true)
    expect(changed).not.toHaveBeenCalled()
    expect(location.pathname).toBe('/')
  })
  it("leaves a tag on another site as a plain link: the address bar can't take it", () => {
    const changed = vi.fn()
    render(
      <TagFilter
        tags={[{ id: 'away', label: 'Elsewhere', href: 'https://other.example/tags/away' }]}
        all={all}
        onChange={changed}
      />,
    )
    const opened = fireEvent.click(screen.getByRole('link', { name: 'Elsewhere' }))
    expect(opened).toBe(true)
    expect(changed).not.toHaveBeenCalled()
  })
})
