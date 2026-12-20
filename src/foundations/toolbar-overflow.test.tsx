import { act, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Toolbar, ToolbarSeparator } from './Toolbar.js'
import { ToolbarAction } from './ToolbarAction.js'

// jsdom lays nothing out: every control is 40px wide, separators 9px, the toolbar as wide as `room`.
let room = 1000
let resize: (() => void) | undefined
beforeEach(() => {
  room = 1000
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const width = this.dataset.slot === 'toolbar-separator' ? 9 : this.dataset.toolbarItem ? 40 : 0
    return {
      width,
      height: 36,
      top: 0,
      left: 0,
      right: width,
      bottom: 36,
      x: 0,
      y: 0,
      toJSON() {},
    } as DOMRect
  })
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return this.dataset.overflow === 'menu' ? room : 0
  })
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resize = callback
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const icon = <svg viewBox="0 0 16 16" />

function Editor({ onAction = () => {} }: { onAction?: (id: string) => void }) {
  const [bold, setBold] = useState(false)
  return (
    <Toolbar aria-label="Text" overflow="menu">
      <ToolbarAction id="undo" label="Undo" icon={icon} onAction={() => onAction('undo')} />
      <ToolbarAction id="redo" label="Redo" icon={icon} onAction={() => onAction('redo')} />
      <ToolbarSeparator />
      <ToolbarAction
        id="bold"
        label="Bold"
        icon={icon}
        isSelected={bold}
        onAction={() => setBold((b) => !b)}
      />
      <ToolbarAction id="italic" label="Italic" icon={icon} isSelected={false} />
      <ToolbarSeparator />
      <ToolbarAction id="link" label="Link" icon={icon} onAction={() => onAction('link')} />
      <ToolbarAction id="save" label="Save" keep onAction={() => onAction('save')} />
    </Toolbar>
  )
}

const shown = () =>
  [...document.querySelectorAll<HTMLElement>('[data-toolbar-item]')]
    .filter((el) => !el.hidden)
    .map((el) => el.dataset.toolbarItem)

describe('Toolbar overflow="menu"', () => {
  it('shows everything and no More button when the row fits', () => {
    render(<Editor />)
    expect(shown()).toEqual(['undo', 'redo', 'separator-2', 'bold', 'italic', 'separator-5', 'link', 'save'])
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
    expect(screen.getByRole('toolbar')).toHaveAttribute('data-measured')
  })

  it('moves actions from the end into More, never a kept one, and drops separators with nothing to separate', () => {
    room = 200
    render(<Editor />)
    // 200 less 48 for More: undo, redo, one separator and Save (kept) fit; the second separator would
    // sit beside the first
    expect(shown()).toEqual(['undo', 'redo', 'separator-2', 'save'])
    expect(screen.getByRole('button', { name: 'More' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeVisible()
  })

  it('lists the hidden actions in order in More; they run from there, toggles as checkable items', async () => {
    room = 200
    const onAction = vi.fn()
    const user = userEvent.setup()
    render(<Editor onAction={onAction} />)
    await user.click(screen.getByRole('button', { name: 'More' }))
    const menu = screen.getByRole('menu', { name: 'More' })
    expect([...menu.querySelectorAll('[role^=menuitem]')].map((item) => item.textContent)).toEqual([
      'Bold',
      'Italic',
      'Link',
    ])
    expect(within(menu).getByRole('menuitemcheckbox', { name: 'Bold' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
    await user.click(within(menu).getByRole('menuitem', { name: 'Link' }))
    expect(onAction).toHaveBeenCalledWith('link')

    await user.click(screen.getByRole('button', { name: 'More' }))
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Bold' }))
    if (!screen.queryByRole('menu')) await user.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getByRole('menuitemcheckbox', { name: 'Bold' })).toHaveAttribute('aria-checked', 'true')
  })

  it('brings actions back as the toolbar widens', () => {
    room = 200
    render(<Editor />)
    expect(shown()).toHaveLength(4)
    room = 1000
    act(() => resize?.())
    expect(shown()).toHaveLength(8)
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
  })

  it('is one clipped row in server HTML until measured', () => {
    const html = renderToString(<Editor />)
    expect(html).toContain('flex-nowrap')
    expect(html).toContain('[&amp;:not([data-measured])]:overflow-hidden')
    expect(html).not.toMatch(/ data-measured=/)
  })

  it('passes axe with the More menu', async () => {
    room = 200
    render(<Editor />)
    await expectNoAxeViolations(document.body)
  })
})

describe('Toolbar without overflow', () => {
  it('wraps as before and has no More button', () => {
    room = 50
    render(<Editor />)
    // the Editor above asks for the menu: a plain toolbar is the default
    const { container } = render(
      <Toolbar aria-label="Plain">
        <ToolbarAction id="a" label="Alpha" />
        <ToolbarAction id="b" label="Beta" />
      </Toolbar>,
    )
    const toolbar = within(container).getByRole('toolbar', { name: 'Plain' })
    expect(toolbar.className).toContain('flex-wrap')
    expect(within(toolbar).queryByRole('button', { name: 'More' })).toBeNull()
    expect(
      within(toolbar)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['Alpha', 'Beta'])
  })
})
