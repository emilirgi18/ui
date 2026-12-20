import { render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { moveTreeItems, type ReorderEvent } from './reorder.js'
import { Tree, TreeItem } from './Tree.js'

type Node = { id: string; name: string; children?: Node[] }
const start: Node[] = [
  {
    id: 'docs',
    name: 'Documents',
    children: [
      { id: 'plan', name: 'Plan' },
      { id: 'notes', name: 'Notes' },
      { id: 'budget', name: 'Budget' },
    ],
  },
  { id: 'pics', name: 'Pictures', children: [{ id: 'kiln', name: 'Kiln' }] },
  { id: 'readme', name: 'Readme' },
]

function Files({
  onReorder,
  allowsDropInto,
}: {
  onReorder?: (e: ReorderEvent) => void
  allowsDropInto?: boolean
}) {
  const [tree, setTree] = useState(start)
  const renderNode = (node: Node) => (
    <TreeItem key={node.id} id={node.id} title={node.name}>
      {node.children?.map(renderNode)}
    </TreeItem>
  )
  return (
    <Tree
      aria-label="Files"
      defaultExpandedKeys={['docs']}
      allowsDropInto={allowsDropInto}
      onReorder={(event) => {
        onReorder?.(event)
        setTree((t) => moveTreeItems(t, event))
      }}
    >
      {tree.map(renderNode)}
    </Tree>
  )
}

// jsdom has no IntersectionObserver: a stand-in that sees every element at once
beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private readonly callback: IntersectionObserverCallback) {}
      observe(target: Element) {
        this.callback([{ isIntersecting: true, target } as IntersectionObserverEntry], this as never)
      }
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return []
      }
    },
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
})

const names = () => screen.getAllByRole('row').map((r) => r.getAttribute('aria-label'))
const row = (name: string) =>
  screen.getAllByRole('row').find((r) => r.getAttribute('aria-label') === name) as HTMLElement

describe('Tree', () => {
  it('opens and closes rows with the chevron and the arrow keys', async () => {
    const user = userEvent.setup()
    render(
      <Tree aria-label="Shop" defaultExpandedKeys={['cups']}>
        <TreeItem id="cups" title="Cups" description="12 items">
          <TreeItem id="mugs" title="Mugs" />
        </TreeItem>
        <TreeItem id="bowls" title="Bowls">
          <TreeItem id="deep" title="Deep bowls" />
        </TreeItem>
      </Tree>,
    )
    expect(screen.getByRole('treegrid', { name: 'Shop' })).toBeInTheDocument()
    expect(names()).toEqual(['Cups', 'Mugs', 'Bowls'])
    expect(row('Cups')).toHaveAttribute('aria-expanded', 'true')
    // React Aria joins the description into the row's name
    expect(row('Cups')).toHaveAccessibleName('Cups 12 items')
    await user.click(within(row('Bowls')).getByRole('button'))
    expect(names()).toEqual(['Cups', 'Mugs', 'Bowls', 'Deep bowls'])
    // from the row (the chevron's own arrow keys move within the row)
    await user.click(within(row('Bowls')).getByText('Bowls'))
    await user.keyboard('{ArrowLeft}')
    expect(names()).toEqual(['Cups', 'Mugs', 'Bowls'])
  })

  it('moves a row within its level and out of its parent from the handle’s menu', async () => {
    const user = userEvent.setup()
    const onReorder = vi.fn()
    render(<Files onReorder={onReorder} />)
    await user.click(within(row('Notes')).getByRole('button', { name: 'Drag Notes' }))
    const menu = screen.getByRole('menu', { name: 'Move Notes' })
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((m) => m.textContent),
    ).toEqual(['Move up', 'Move down', 'Move out of Documents'])
    await user.click(within(menu).getByRole('menuitem', { name: 'Move out of Documents' }))
    expect(onReorder).toHaveBeenCalledWith({ keys: ['notes'], target: 'docs', position: 'after' })
    expect(names()).toEqual(['Documents', 'Plan', 'Budget', 'Notes', 'Pictures', 'Readme'])
    await waitFor(() =>
      expect(document.activeElement).toBe(within(row('Notes')).getByRole('button', { name: 'Drag Notes' })),
    )
  })

  it('calls onLoadMore when an item with more opens, and shows the wait', async () => {
    const user = userEvent.setup()
    const onLoadMore = vi.fn()
    const { rerender } = render(
      <Tree aria-label="Orders">
        <TreeItem id="2026" title="2026" onLoadMore={onLoadMore} />
      </Tree>,
    )
    expect(onLoadMore).not.toHaveBeenCalled()
    await user.click(within(row('2026')).getByRole('button'))
    expect(onLoadMore).toHaveBeenCalled()
    rerender(
      <Tree aria-label="Orders" expandedKeys={['2026']}>
        <TreeItem id="2026" title="2026" onLoadMore={onLoadMore} isLoadingMore />
      </Tree>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Loading more…')
  })

  it('shows the empty state', () => {
    render(
      <Tree aria-label="Folders" items={[]}>
        {() => <TreeItem title="x" />}
      </Tree>,
    )
    expect(screen.getByRole('heading', { name: 'Nothing here yet' })).toBeInTheDocument()
  })

  it('passes axe with handles, selection and descriptions', async () => {
    const { container } = render(
      <div>
        <Files />
        <Tree aria-label="Pick" selectionMode="multiple" defaultExpandedKeys={['a']}>
          <TreeItem id="a" title="Alpha" description="Two items">
            <TreeItem id="a1" title="One" />
          </TreeItem>
        </Tree>
      </div>,
    )
    await expectNoAxeViolations(container)
  })
})
