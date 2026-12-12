import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ButtonLink } from '../foundations/Button.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { ActionBar } from './ActionBar.js'

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void
let fire: Callback = () => {}
const observed: Element[] = []

beforeEach(() => {
  observed.length = 0
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: Callback) {
        fire = callback
      }
      observe(el: Element) {
        observed.push(el)
      }
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

function Page({ watch }: { watch?: string }) {
  return (
    <>
      <a id="hero-action" href="/book">
        Book a table
      </a>
      <ActionBar watch={watch}>
        <ButtonLink href="/book">Book a table</ButtonLink>
        <ButtonLink href="/visit" variant="secondary">
          Get directions
        </ButtonLink>
      </ActionBar>
    </>
  )
}

const bar = () => screen.getByRole('region', { name: 'Quick actions', hidden: true })

describe('ActionBar', () => {
  it('always shows without a watch, and leaves a gap of its height', async () => {
    const { container } = render(<Page />)
    expect(bar()).toHaveAttribute('data-shown')
    expect(bar()).not.toHaveAttribute('inert')
    expect(container.querySelector('[data-slot="action-bar-spacer"]')).toHaveAttribute('aria-hidden', 'true')
    await expectNoAxeViolations(container)
  })

  it('hides while the watched action is on screen, and is inert then', () => {
    render(<Page watch="#hero-action" />)
    const hero = document.getElementById('hero-action')!
    expect(observed).toEqual([hero])
    expect(bar()).not.toHaveAttribute('data-shown')
    expect(bar()).toHaveAttribute('inert')

    act(() => fire([{ target: hero, isIntersecting: false }]))
    expect(bar()).toHaveAttribute('data-shown')
    expect(bar()).not.toHaveAttribute('inert')
    expect(screen.getByRole('region', { name: 'Quick actions' })).toBeInTheDocument()

    act(() => fire([{ target: hero, isIntersecting: true }]))
    expect(bar()).toHaveAttribute('inert')
  })

  it('shows when the selector finds nothing or is not a selector', () => {
    const { unmount } = render(<Page watch="#nowhere" />)
    expect(bar()).toHaveAttribute('data-shown')
    unmount()
    render(<Page watch="[[" />)
    expect(bar()).toHaveAttribute('data-shown')
  })
})
