import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { AppShell, type AppShellProps } from './AppShell.js'
import { InspectorButton } from './Inspector.js'

/** jsdom has no matchMedia: answer min-width and max-width queries for one screen width. */
function screenWidth(width: number) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => {
      const min = /min-width:\s*([\d.]+)px/.exec(query)
      const max = /max-width:\s*([\d.]+)px/.exec(query)
      const matches = (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]))
      return { matches, media: query, addEventListener: () => {}, removeEventListener: () => {} }
    },
  })
}
/** A screen whose width can change, telling the queries' listeners. */
function resizableScreen(start: number) {
  let width = start
  const listeners = new Set<() => void>()
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      get matches() {
        const min = /min-width:\s*([\d.]+)px/.exec(query)
        const max = /max-width:\s*([\d.]+)px/.exec(query)
        return (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]))
      },
      media: query,
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    }),
  })
  return (next: number) => {
    width = next
    act(() => listeners.forEach((listener) => listener()))
  }
}
afterEach(() => {
  Reflect.deleteProperty(window, 'matchMedia')
})
beforeAll(() => {
  // React Aria's sheet: no IntersectionObserver or scrolling in jsdom
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private callback: IntersectionObserverCallback) {}
      observe(target: Element) {
        this.callback([{ target, intersectionRatio: 1 } as never], this as never)
      }
      disconnect() {}
    },
  )
  Element.prototype.scrollTo = function (this: Element) {
    queueMicrotask(() => this.dispatchEvent(new Event('scrollend')))
  } as never
})

function Shell(props: Partial<AppShellProps>) {
  return (
    <AppShell
      header={
        <header>
          <InspectorButton />
        </header>
      }
      nav={<nav aria-label="Main">Menu</nav>}
      inspector={<p>Order 1023, Tartu</p>}
      inspectorLabel="Order details"
      {...props}
    >
      <h1>Orders</h1>
    </AppShell>
  )
}

const handle = () => screen.getByRole('separator', { name: 'Resize Order details' })

describe('AppShell inspector coming and going', () => {
  it("keeps the page's state when an inspector is given or taken away", async () => {
    screenWidth(1440)
    const user = userEvent.setup()
    function Orders() {
      const [picked, setPicked] = useState<string | null>(null)
      return (
        <AppShell
          header={<header>Ladu</header>}
          nav={<nav aria-label="Main">Menu</nav>}
          inspector={picked ? <p>Order {picked}</p> : undefined}
          inspectorLabel="Order details"
        >
          <h1>Orders</h1>
          <TypedNote />
          <button type="button" onClick={() => setPicked('1023')}>
            Pick 1023
          </button>
          <button type="button" onClick={() => setPicked(null)}>
            Pick none
          </button>
        </AppShell>
      )
    }
    function TypedNote() {
      const [note, setNote] = useState('')
      return <input aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
    }
    render(<Orders />)
    await user.type(screen.getByRole('textbox', { name: 'Note' }), 'Ring first')
    await user.click(screen.getByRole('button', { name: 'Pick 1023' }))
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('Ring first')
    await user.click(screen.getByRole('button', { name: 'Pick none' }))
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('Ring first')
  })
})

describe('AppShell inspector from 1280px', () => {
  it('opens and closes as a column from InspectorButton, which says its state', async () => {
    screenWidth(1440)
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<Shell onInspectorOpenChange={onOpenChange} />)
    const button = screen.getByRole('button', { name: 'Order details' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('complementary')).toBeNull()

    await user.click(button)
    const column = screen.getByRole('complementary', { name: 'Order details' })
    expect(within(column).getByText('Order 1023, Tartu')).toBeInTheDocument()
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAttribute('aria-controls', column.id)
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(document.querySelector('[data-slot=app-shell]')).toHaveAttribute('data-inspector-open')
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(button)
    expect(screen.queryByRole('complementary')).toBeNull()
  })

  it('resizes from its handle by keys, within 280 to 560px, and reports the width', async () => {
    screenWidth(1440)
    const user = userEvent.setup()
    const onWidth = vi.fn()
    render(<Shell defaultInspectorOpen onInspectorWidthChange={onWidth} />)
    const shell = document.querySelector<HTMLElement>('[data-slot=app-shell]')!
    expect(shell.style.getPropertyValue('--inspector-w')).toBe('320px')
    expect(handle()).toHaveAttribute('aria-valuenow', '320')
    expect(handle()).toHaveAttribute('aria-valuemin', '280')
    expect(handle()).toHaveAttribute('aria-valuemax', '560')

    handle().focus()
    await user.keyboard('{ArrowLeft}')
    expect(handle()).toHaveAttribute('aria-valuenow', '336')
    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}')
    expect(handle()).toHaveAttribute('aria-valuenow', '400')
    await user.keyboard('{ArrowRight}')
    expect(handle()).toHaveAttribute('aria-valuenow', '384')
    await user.keyboard('{End}')
    expect(handle()).toHaveAttribute('aria-valuenow', '560')
    await user.keyboard('{ArrowLeft}')
    expect(handle()).toHaveAttribute('aria-valuenow', '560')
    await user.keyboard('{Home}')
    expect(handle()).toHaveAttribute('aria-valuenow', '280')
    expect(shell.style.getPropertyValue('--inspector-w')).toBe('280px')
    expect(onWidth).toHaveBeenLastCalledWith(280)
  })

  it('opens Narrower, Wider and Reset width from a press on the handle without moving', async () => {
    screenWidth(1440)
    const user = userEvent.setup()
    render(<Shell defaultInspectorOpen defaultInspectorWidth={360} />)
    fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 100, clientY: 200 })
    fireEvent.pointerUp(handle(), { button: 0, pointerId: 1, clientX: 101, clientY: 200 })
    const menu = await screen.findByRole('menu', { name: 'Resize Order details' })
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Narrower', 'Wider', 'Reset width'])
    await user.click(within(menu).getByRole('menuitem', { name: 'Wider' }))
    expect(handle()).toHaveAttribute('aria-valuenow', '392')
    await waitFor(() => expect(handle()).toHaveFocus())

    fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 100, clientY: 50 })
    fireEvent.pointerUp(handle(), { button: 0, pointerId: 1, clientX: 100, clientY: 50 })
    await user.click(await screen.findByRole('menuitem', { name: 'Reset width' }))
    expect(handle()).toHaveAttribute('aria-valuenow', '360')
  })

  it('resizes by a pointer drag towards the page', () => {
    screenWidth(1440)
    render(<Shell defaultInspectorOpen />)
    fireEvent.pointerDown(handle(), { button: 0, pointerId: 1, clientX: 1000 })
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 960 })
    expect(handle()).toHaveAttribute('data-resizing')
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 900 })
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 900 })
    expect(handle()).toHaveAttribute('aria-valuenow', '420')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('passes axe while open', async () => {
    screenWidth(1440)
    render(<Shell defaultInspectorOpen />)
    await expectNoAxeViolations(document.body)
  })
})

describe('AppShell inspector under 1280px', () => {
  it('opens as a sheet from the end, named by its label', async () => {
    screenWidth(1024)
    const user = userEvent.setup()
    render(<Shell />)
    await user.click(screen.getByRole('button', { name: 'Order details' }))
    const sheet = await screen.findByRole('dialog', { name: 'Order details' })
    expect(within(sheet).getByText('Order 1023, Tartu')).toBeInTheDocument()
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(document.querySelector('[data-slot=sheet]')).toHaveAttribute('data-position', 'right')
    await user.click(within(sheet).getByRole('button', { name: 'Close' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Order details' })).toHaveAttribute('aria-expanded', 'false'),
    )
  })
})

describe('AppShell inspector open at load on a narrow screen', () => {
  it('stays hidden rather than covering the page, and opens as a sheet when asked', async () => {
    screenWidth(390)
    const user = userEvent.setup()
    render(<Shell defaultInspectorOpen />)
    const button = screen.getByRole('button', { name: 'Order details' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await user.click(button)
    expect(await screen.findByRole('dialog', { name: 'Order details' })).toBeInTheDocument()
    expect(button).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('AppShell inspector as the window narrows and widens', () => {
  it('hides under 1280px without telling the app it closed, and comes back at 1280px', () => {
    const resize = resizableScreen(1440)
    const onOpenChange = vi.fn()
    render(<Shell defaultInspectorOpen onInspectorOpenChange={onOpenChange} />)
    const button = screen.getByRole('button', { name: 'Order details' })
    expect(screen.getByRole('complementary', { name: 'Order details' })).toBeInTheDocument()
    resize(1024)
    expect(screen.queryByRole('complementary', { name: 'Order details' })).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(button).toHaveAttribute('aria-expanded', 'false')
    resize(1440)
    expect(screen.getByRole('complementary', { name: 'Order details' })).toBeInTheDocument()
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})

describe('AppShell without an inspector', () => {
  it('is unchanged: no column, no width variable, InspectorButton renders nothing', () => {
    screenWidth(1440)
    render(
      <AppShell header={<InspectorButton />} nav={<nav aria-label="Main">Menu</nav>}>
        <h1>Orders</h1>
      </AppShell>,
    )
    const shell = document.querySelector<HTMLElement>('[data-slot=app-shell]')!
    expect(shell.getAttribute('style')).toBeNull()
    expect(shell).not.toHaveAttribute('data-inspector-open')
    expect(shell.className).not.toContain('inspector')
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('AppShell inspector on the server', () => {
  it('draws the open column with its width, for CSS to show from 1280px', () => {
    const html = renderToString(<Shell defaultInspectorOpen defaultInspectorWidth={400} />)
    expect(html).toContain('--inspector-w:400px')
    expect(html).toContain('data-slot="app-inspector"')
    expect(html).toContain('Order 1023, Tartu')
    expect(html).toContain('aria-valuenow="400"')
  })

  it('opens at 320px when the width it is given is not a number (a bad cookie)', () => {
    for (const width of [Number('wide'), Infinity]) {
      const html = renderToString(<Shell defaultInspectorOpen defaultInspectorWidth={width} />)
      expect(html).toContain('--inspector-w:320px')
      expect(html).toContain('aria-valuenow="320"')
    }
  })
})
