import { act, fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { BeforeAfter } from './BeforeAfter.js'
import { ScrollRow } from './ScrollRow.js'

const photo = (alt: string) => ({ src: `/${alt}.jpg`, alt, width: 1600, height: 1200 })

describe('ScrollRow', () => {
  let room = 0
  let resize: () => void = () => {}
  beforeEach(() => {
    room = 0
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === 'scroll-row-track' ? 400 : 0
    })
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === 'scroll-row-track' ? 400 + room : 0
    })
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce') && reduce,
      media: query,
    }))
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })
  let reduce = false

  const row = (
    <ScrollRow label="Photos of the kitchen">
      <img {...photo('a')} />
      <img {...photo('b')} />
      <img {...photo('c')} />
    </ScrollRow>
  )

  it('a focusable region named by its label, each item a list item; no buttons when it fits', async () => {
    const { container } = render(row)
    const region = screen.getByRole('region', { name: 'Photos of the kitchen' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.queryByRole('button')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('shows Previous and Next when it overflows, disabled at each end, and scrolls by most of a row', async () => {
    room = 800
    reduce = false
    render(row)
    act(() => resize())
    const region = screen.getByRole('region')
    const previous = screen.getByRole('button', { name: 'Previous' })
    const next = screen.getByRole('button', { name: 'Next' })
    expect(previous).toBeDisabled()
    expect(next).toBeEnabled()
    expect(next).toHaveAttribute('aria-controls', region.id)
    const scrollBy = vi.fn()
    region.scrollBy = scrollBy as unknown as typeof region.scrollBy
    await userEvent.click(next)
    expect(scrollBy).toHaveBeenCalledWith({ left: 360, behavior: 'smooth' })
    region.scrollLeft = 800
    fireEvent.scroll(region)
    expect(next).toBeDisabled()
    expect(previous).toBeEnabled()
  })

  it('jumps instead of gliding under reduced motion', async () => {
    room = 800
    reduce = true
    render(row)
    act(() => resize())
    const region = screen.getByRole('region')
    const scrollBy = vi.fn()
    region.scrollBy = scrollBy as unknown as typeof region.scrollBy
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(scrollBy).toHaveBeenCalledWith({ left: 360, behavior: 'auto' })
  })

  it('sends the row without buttons in the server’s HTML', () => {
    const html = renderToString(row)
    expect(html).toContain('role="region"')
    expect(html).not.toContain('<button')
  })
})

describe('BeforeAfter', () => {
  const pair = (
    <BeforeAfter
      label="Kitchen, before and after"
      before={photo('The old kitchen')}
      after={photo('The new kitchen')}
    />
  )

  it('keeps both photos’ alt text and names its divider; its value says what it means', async () => {
    const { container } = render(pair)
    expect(screen.getByRole('img', { name: 'The old kitchen' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'The new kitchen' })).toBeInTheDocument()
    const divider = screen.getByRole('slider')
    expect(screen.getByRole('group', { name: 'Kitchen, before and after' })).toContainElement(divider)
    expect(divider).toHaveAttribute('aria-valuetext', 'Before 50%, after 50%')
    await expectNoAxeViolations(container)
  })

  it('moves with the arrow keys, Home and End, and moves the cut with it', async () => {
    const { container } = render(pair)
    await userEvent.tab()
    expect(screen.getByRole('slider')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Before 52%, after 48%')
    const cut = container.querySelector<HTMLElement>('[style*="--split"]')!
    expect(cut.style.getPropertyValue('--split')).toBe('52%')
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Before 100%, after 0%')
    await userEvent.keyboard('{Home}')
    expect(cut.style.getPropertyValue('--split')).toBe('0%')
  })

  it('starts where asked, within 0 to 100, and takes its words from labels', () => {
    render(
      <BeforeAfter
        label="Köök"
        defaultValue={130}
        before={photo('Enne')}
        after={photo('Pärast')}
        labels={{ before: 'Enne', after: 'Pärast', value: 'Enne {before}%, pärast {after}%' }}
      />,
    )
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Enne 100%, pärast 0%')
  })

  it('lets the page scroll up and down over the photos on touch', () => {
    const { container } = render(pair)
    const track = container.querySelector<HTMLElement>('.cursor-ew-resize')!
    expect(track.style.touchAction).toBe('pan-y')
  })

  it('sends a still 50/50 split with both photos in the server’s HTML', () => {
    const html = renderToString(pair)
    expect(html).toContain('alt="The old kitchen"')
    expect(html).toContain('alt="The new kitchen"')
    expect(html).toContain('--split:50%')
    expect(html).toContain('touch-action:pan-y')
  })
})
