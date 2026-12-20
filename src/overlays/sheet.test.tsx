import { render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { Button } from '../foundations/Button.js'
import { TextLink } from '../foundations/TextLink.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { HoverCard, HoverCardTrigger } from './HoverCard.js'
import { Sheet, SheetTrigger } from './Sheet.js'

beforeAll(() => {
  // jsdom has no IntersectionObserver or scrolling. React Aria's sheet scrolls itself in and out and
  // watches its content to know when it has left: a scroll to 0 takes a bottom sheet off screen.
  const observers = new Set<{ callback: IntersectionObserverCallback; target: Element }>()
  class Observer {
    constructor(private callback: IntersectionObserverCallback) {}
    observe(target: Element) {
      observers.add({ callback: this.callback, target })
      this.callback([{ target, intersectionRatio: 1, isIntersecting: true } as never], this as never)
    }
    unobserve() {}
    disconnect() {
      for (const o of observers) if (o.callback === this.callback) observers.delete(o)
    }
    takeRecords() {
      return []
    }
  }
  vi.stubGlobal('IntersectionObserver', Observer)
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
    const to = typeof options === 'object' ? (options.top ?? options.left) : options
    queueMicrotask(() => {
      if (to === 0)
        for (const o of observers)
          if (this.contains(o.target))
            o.callback(
              [{ target: o.target, intersectionRatio: 0, isIntersecting: false } as never],
              {} as never,
            )
      this.dispatchEvent(new Event('scrollend'))
    })
  } as never
})

function Filters({ onApply = () => {} }: { onApply?: () => void }) {
  return (
    <SheetTrigger>
      <Button>Filters</Button>
      <Sheet
        title="Filter orders"
        footer={({ close }) => <Button onPress={() => (onApply(), close())}>Apply</Button>}
      >
        <p>Pick a town.</p>
      </Sheet>
    </SheetTrigger>
  )
}

describe('Sheet', () => {
  it('opens from its trigger as a named dialog with a grab bar, a Close button and its footer', async () => {
    const user = userEvent.setup()
    render(<Filters />)
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const dialog = await screen.findByRole('dialog', { name: 'Filter orders' })
    expect(within(dialog).getByText('Pick a town.')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Close' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Apply' })).toBeInTheDocument()
    expect(document.querySelector('[data-slot=sheet-grabber]')).toHaveAttribute('aria-hidden', 'true')
    expect(document.querySelector('[data-slot=sheet]')).toHaveAttribute('data-position', 'bottom')
  })

  it('closes with Close, a footer action and Escape, and focus returns to the trigger', async () => {
    const user = userEvent.setup()
    const onApply = vi.fn()
    render(<Filters onApply={onApply} />)
    const trigger = screen.getByRole('button', { name: 'Filters' })
    await user.click(trigger)
    await user.click(await screen.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    await user.click(trigger)
    await user.click(await screen.findByRole('button', { name: 'Apply' }))
    expect(onApply).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    await user.click(trigger)
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('comes from the end as a side sheet with no grab bar; controlled', async () => {
    const onOpenChange = vi.fn()
    render(
      <Sheet title="Details" position="end" isOpen onOpenChange={onOpenChange}>
        Order 1023
      </Sheet>,
    )
    const dialog = await screen.findByRole('dialog', { name: 'Details' })
    expect(document.querySelector('[data-slot=sheet]')).toHaveAttribute('data-position', 'right')
    expect(document.querySelector('[data-slot=sheet-grabber]')).toBeNull()
    await userEvent.setup().click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('passes axe', async () => {
    render(
      <Sheet title="Filter orders" isOpen>
        <p>Pick a town.</p>
      </Sheet>,
    )
    await screen.findByRole('dialog')
    await expectNoAxeViolations(document.body)
  })
})

function Person() {
  return (
    <HoverCardTrigger>
      <TextLink href="/people/liis">Liis Tamm</TextLink>
      <HoverCard aria-label="Liis Tamm">
        <p>Potter in Tartu.</p>
        <Button size="sm">Follow</Button>
      </HoverCard>
    </HoverCardTrigger>
  )
}

describe('HoverCard', () => {
  it('opens on keyboard focus with focus kept on the link, and Escape closes it', async () => {
    const user = userEvent.setup()
    render(<Person />)
    await user.tab()
    const link = screen.getByRole('link', { name: 'Liis Tamm' })
    expect(link).toHaveFocus()
    expect(await screen.findByText('Potter in Tartu.')).toBeInTheDocument()
    expect(link).toHaveFocus()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByText('Potter in Tartu.')).toBeNull())
  })

  it('opens after hovering for the delay, and its button works', async () => {
    const user = userEvent.setup()
    const onPress = vi.fn()
    render(
      <HoverCardTrigger delay={50}>
        <TextLink href="/people/liis">Liis Tamm</TextLink>
        <HoverCard>
          <Button size="sm" onPress={onPress}>
            Follow
          </Button>
        </HoverCard>
      </HoverCardTrigger>,
    )
    // React Aria opens a preview on hover only once a pointer has been used on the page
    await user.click(document.body)
    await user.hover(screen.getByRole('link', { name: 'Liis Tamm' }))
    const follow = await screen.findByRole('button', { name: 'Follow' })
    await user.hover(follow)
    await user.click(follow)
    expect(onPress).toHaveBeenCalledOnce()
  })

  it('leaves the link a link', () => {
    render(<Person />)
    expect(screen.getByRole('link', { name: 'Liis Tamm' })).toHaveAttribute('href', '/people/liis')
  })

  it('passes axe while open', async () => {
    const user = userEvent.setup()
    render(<Person />)
    await user.tab()
    await screen.findByText('Potter in Tartu.')
    await expectNoAxeViolations(document.body)
  })
})
