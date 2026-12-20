import { render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { ListView, ListViewItem } from './ListView.js'
import { menuMoveEvent, moveTreeItems, reorderItems, toReorderEvent, type ReorderEvent } from './reorder.js'

const abc = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }]
const ids = (list: { id: string }[]) => list.map((item) => item.id).join('')

describe('reorderItems', () => {
  it('moves rows before or after a target, keeping their order, and never mutates', () => {
    expect(ids(reorderItems(abc, { keys: ['d'], target: 'a', position: 'before' }))).toBe('dabc')
    expect(ids(reorderItems(abc, { keys: ['a'], target: 'c', position: 'after' }))).toBe('bcad')
    expect(ids(reorderItems(abc, { keys: ['d', 'a'], target: 'b', position: 'after' }))).toBe('badc')
    expect(ids(reorderItems(abc, { keys: ['a'], target: 'b', position: 'into' }))).toBe('bacd')
    expect(ids(reorderItems(abc, { keys: ['b'], target: 'b', position: 'before' }))).toBe('abcd')
    expect(ids(abc)).toBe('abcd')
    const named = [{ name: 'x' }, { name: 'y' }]
    expect(reorderItems(named, { keys: ['y'], target: 'x', position: 'before' }, (n) => n.name)).toEqual([
      { name: 'y' },
      { name: 'x' },
    ])
  })

  it('reads React Aria’s event: a drop on a row is into it', () => {
    expect(
      toReorderEvent({
        keys: new Set(['b']),
        dropOperation: 'move',
        target: { type: 'item', key: 'd', dropPosition: 'on' },
      }),
    ).toEqual({ keys: ['b'], target: 'd', position: 'into' })
  })

  it('works out the menu’s moves', () => {
    const keys = ['a', 'b', 'c']
    expect(menuMoveEvent(keys, 'b', 'up')).toEqual({ keys: ['b'], target: 'a', position: 'before' })
    expect(menuMoveEvent(keys, 'b', 'bottom')).toEqual({ keys: ['b'], target: 'c', position: 'after' })
    expect(menuMoveEvent(keys, 'a', 'up')).toBeNull()
    expect(menuMoveEvent(keys, 'c', 'down')).toBeNull()
    expect(menuMoveEvent(keys, 'b', 'out')).toBeNull()
    expect(menuMoveEvent(keys, 'b', 'out', 'p')).toEqual({ keys: ['b'], target: 'p', position: 'after' })
  })
})

type Node = { id: string; children?: Node[] }
const tree: Node[] = [
  { id: 'docs', children: [{ id: 'a' }, { id: 'b', children: [{ id: 'b1' }] }] },
  { id: 'pics', children: [{ id: 'p1' }] },
  { id: 'readme' },
]
const shape = (nodes: Node[]): string =>
  nodes.map((n) => (n.children ? `${n.id}(${shape(n.children)})` : n.id)).join(' ')

describe('moveTreeItems', () => {
  it('moves into an item, beside one at another level, and out of a parent', () => {
    expect(shape(moveTreeItems(tree, { keys: ['readme'], target: 'pics', position: 'into' }))).toBe(
      'docs(a b(b1)) pics(p1 readme)',
    )
    expect(shape(moveTreeItems(tree, { keys: ['p1'], target: 'a', position: 'before' }))).toBe(
      'docs(p1 a b(b1)) pics() readme',
    )
    expect(shape(moveTreeItems(tree, { keys: ['b1'], target: 'docs', position: 'after' }))).toBe(
      'docs(a b()) b1 pics(p1) readme',
    )
  })

  it('refuses a move into the node’s own branch and keeps untouched branches', () => {
    expect(shape(moveTreeItems(tree, { keys: ['docs'], target: 'b1', position: 'into' }))).toBe(shape(tree))
    const moved = moveTreeItems(tree, { keys: ['readme'], target: 'docs', position: 'before' })
    expect(moved[1]).toBe(tree[0])
    expect(moved[2]).toBe(tree[1])
  })
})

const rows = () => screen.getAllByRole('row')

function Reorderable({ onReorder }: { onReorder?: (event: ReorderEvent) => void }) {
  const [items, setItems] = useState([
    { id: 'a', name: 'Alpha' },
    { id: 'b', name: 'Bravo' },
    { id: 'c', name: 'Charlie' },
  ])
  return (
    <ListView
      aria-label="Queue"
      items={items}
      onReorder={(event) => {
        onReorder?.(event)
        setItems((list) => reorderItems(list, event))
      }}
    >
      {(item) => <ListViewItem title={item.name} />}
    </ListView>
  )
}

describe('ListView', () => {
  it('lists rows with their words, ends and links', () => {
    render(
      <ListView aria-label="Team">
        <ListViewItem id="a" title="Kadri Lepp" description="Tartu" end="Owner" />
        <ListViewItem id="b" title="Mart Kask" href="/people/mart" />
      </ListView>,
    )
    expect(screen.getByRole('grid', { name: 'Team' })).toBeInTheDocument()
    expect(rows().map((r) => r.textContent)).toEqual(['Kadri Lepp TartuOwner', 'Mart Kask'])
    expect(rows()[1]).toHaveAttribute('data-href', '/people/mart')
  })

  it('selects with checkboxes in multiple mode and reports actions', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    const onAction = vi.fn()
    render(
      <ListView
        aria-label="Files"
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
        onAction={onAction}
      >
        <ListViewItem id="a" title="Plan.pdf" />
        <ListViewItem id="b" title="Notes.txt" />
      </ListView>,
    )
    const boxes = screen.getAllByRole('checkbox')
    expect(boxes).toHaveLength(2)
    expect(boxes[0]).toHaveAccessibleName('Select Plan.pdf')
    await user.click(boxes[1] as HTMLElement)
    expect([...(onSelectionChange.mock.lastCall?.[0] as Set<string>)]).toEqual(['b'])
    expect(rows()[1]).toHaveAttribute('aria-selected', 'true')
  })

  it('shows the empty state', () => {
    render(
      <ListView aria-label="Orders" items={[]}>
        {() => <ListViewItem title="x" />}
      </ListView>,
    )
    expect(screen.getByRole('heading', { name: 'Nothing here yet' })).toBeInTheDocument()
  })

  it('moves a row from its handle’s menu, then focuses the moved row’s handle', async () => {
    const user = userEvent.setup()
    const onReorder = vi.fn()
    render(<Reorderable onReorder={onReorder} />)
    const handle = within(rows()[1] as HTMLElement).getByRole('button', { name: 'Drag Bravo' })
    await user.click(handle)
    const menu = screen.getByRole('menu', { name: 'Move Bravo' })
    // top and bottom would repeat up and down in a list of three
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((m) => m.textContent),
    ).toEqual(['Move up', 'Move down'])
    await user.click(within(menu).getByRole('menuitem', { name: 'Move up' }))
    expect(onReorder).toHaveBeenCalledWith({ keys: ['b'], target: 'a', position: 'before' })
    expect(rows().map((r) => r.textContent)).toEqual(['Bravo', 'Alpha', 'Charlie'])
    expect(document.activeElement).toBe(
      within(rows()[0] as HTMLElement).getByRole('button', { name: 'Drag Bravo' }),
    )
  })

  it('closes the menu on Escape and gives focus back to the handle', async () => {
    const user = userEvent.setup()
    render(<Reorderable />)
    const handle = within(rows()[1] as HTMLElement).getByRole('button', { name: 'Drag Bravo' })
    await user.click(handle)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(handle))
  })

  it('offers only the moves that go somewhere', async () => {
    const user = userEvent.setup()
    render(<Reorderable />)
    await user.click(within(rows()[0] as HTMLElement).getByRole('button', { name: 'Drag Alpha' }))
    expect(screen.getAllByRole('menuitem').map((m) => m.textContent)).toEqual(['Move down', 'Move to bottom'])
  })

  it('loads more with a button when it has no box, never twice while loading', async () => {
    const user = userEvent.setup()
    const onLoadMore = vi.fn()
    const { rerender } = render(
      <ListView aria-label="Feed" onLoadMore={onLoadMore}>
        <ListViewItem id="a" title="One" />
      </ListView>,
    )
    await user.click(screen.getByRole('button', { name: 'Load more' }))
    expect(onLoadMore).toHaveBeenCalledTimes(1)
    rerender(
      <ListView aria-label="Feed" onLoadMore={onLoadMore} isLoadingMore>
        <ListViewItem id="a" title="One" />
      </ListView>,
    )
    await user.click(screen.getByRole('button', { name: /Loading more/ }))
    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })

  it('draws only the first rows on the server, plainly', () => {
    const many = Array.from({ length: 500 }, (_, i) => ({ id: `r${i}`, name: `Row ${i}` }))
    const html = renderToString(
      <ListView aria-label="Long" items={many} height={440}>
        {(item) => <ListViewItem title={item.name} />}
      </ListView>,
    )
    expect(html.match(/role="row"/g)).toHaveLength(11)
    expect(html).toContain('--list-height:440px')
    expect(html).not.toMatch(/position:absolute/)
  })

  it('passes axe with selection, links and handles', async () => {
    const { container } = render(
      <div>
        <ListView aria-label="Files" selectionMode="multiple">
          <ListViewItem id="a" title="Plan.pdf" description="12 kB" />
          <ListViewItem id="b" title="Notes.txt" />
        </ListView>
        <Reorderable />
      </div>,
    )
    await expectNoAxeViolations(container)
  })
})
