import { fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { DataTable, filterRows, foldText, sortRows, type DataTableColumn } from './DataTable.js'
import { reorderItems } from './reorder.js'

type Order = { id: string; customer: string; town: string; total: number | null; placed: Date }
const orders: Order[] = [
  { id: 'o1', customer: 'Kadri Lepp', town: 'Pärnu', total: 42, placed: new Date('2026-03-02') },
  { id: 'o2', customer: 'Mart Kask', town: 'Tartu', total: 7.5, placed: new Date('2026-01-15') },
  { id: 'o3', customer: 'Liis Tamm', town: 'Tallinn', total: null, placed: new Date('2026-02-20') },
  { id: 'o4', customer: 'Order 10', town: 'Tapa', total: 120, placed: new Date('2026-04-01') },
  { id: 'o5', customer: 'Order 9', town: 'Narva', total: 15, placed: new Date('2025-12-30') },
]
const columns: DataTableColumn<Order>[] = [
  { id: 'customer', label: 'Customer', sortable: true },
  { id: 'town', label: 'Town', sortable: true },
  {
    id: 'total',
    label: 'Total',
    sortable: true,
    align: 'end',
    render: (o) => (o.total === null ? '—' : `€${o.total}`),
  },
  {
    id: 'placed',
    label: 'Placed',
    sortable: true,
    filterValue: (o) => o.placed.toISOString().slice(0, 10),
    render: (o) => o.placed.toISOString().slice(0, 10),
  },
]
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })
const ids = (list: Order[]) => list.map((o) => o.id).join(' ')
const bodyRows = () => screen.getAllByRole('row').slice(1)
const firstCells = () => bodyRows().map((r) => within(r).getAllByRole('rowheader')[0]?.textContent)

describe('sorting and search', () => {
  it('sorts numbers, dates and text with numbers in it; empty values last either way', () => {
    const [, , total, placed] = columns as [
      DataTableColumn<Order>,
      DataTableColumn<Order>,
      DataTableColumn<Order>,
      DataTableColumn<Order>,
    ]
    expect(ids(sortRows(orders, total, 'ascending', collator))).toBe('o2 o5 o1 o4 o3')
    expect(ids(sortRows(orders, total, 'descending', collator))).toBe('o4 o1 o5 o2 o3')
    expect(ids(sortRows(orders, placed, 'ascending', collator))).toBe('o5 o2 o3 o1 o4')
    const customer = columns[0] as DataTableColumn<Order>
    // "Order 9" before "Order 10"
    expect(ids(sortRows(orders, customer, 'ascending', collator))).toBe('o1 o3 o2 o5 o4')
  })

  it('finds every word, ignoring case and accents, in any column', () => {
    expect(foldText('Pärnu')).toBe('parnu')
    expect(ids(filterRows(orders, columns, 'PARNU'))).toBe('o1')
    expect(ids(filterRows(orders, columns, 'order ta'))).toBe('o4')
    expect(ids(filterRows(orders, columns, '2026-02'))).toBe('o3')
    expect(ids(filterRows(orders, columns, '  '))).toBe(ids(orders))
  })
})

describe('DataTable', () => {
  it('sorts by a header press and reports it', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    render(<DataTable aria-label="Orders" columns={columns} rows={orders} onSortChange={onSortChange} />)
    expect(screen.getByRole('grid', { name: 'Orders' })).toBeInTheDocument()
    await user.click(screen.getByRole('columnheader', { name: 'Total' }))
    expect(onSortChange).toHaveBeenLastCalledWith({ column: 'total', direction: 'ascending' })
    expect(firstCells()).toEqual(['Mart Kask', 'Order 9', 'Kadri Lepp', 'Order 10', 'Liis Tamm'])
    expect(screen.getByRole('columnheader', { name: 'Total' })).toHaveAttribute('aria-sort', 'ascending')
  })

  it('leaves the order to the app with manualSort', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    render(
      <DataTable
        aria-label="Orders"
        columns={columns}
        rows={orders}
        manualSort
        onSortChange={onSortChange}
      />,
    )
    await user.click(screen.getByRole('columnheader', { name: 'Total' }))
    expect(onSortChange).toHaveBeenCalled()
    expect(firstCells()[0]).toBe('Kadri Lepp')
  })

  it('searches, counts the rows shown, and clears a search that finds nothing', async () => {
    const user = userEvent.setup()
    render(<DataTable aria-label="Orders" columns={columns} rows={orders} searchable />)
    const count = document.querySelector('[data-slot="data-table-count"]')
    expect(count).toHaveTextContent('5 rows')
    expect(count).toHaveAttribute('aria-live', 'polite')
    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'order')
    expect(firstCells()).toEqual(['Order 10', 'Order 9'])
    expect(count).toHaveTextContent('2 of 5 rows')
    await user.type(screen.getByRole('searchbox'), ' zz')
    expect(screen.getByText('No rows match “order zz”')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show all rows' }))
    expect(bodyRows()).toHaveLength(5)
  })

  it('counts server data with total', () => {
    render(<DataTable aria-label="Orders" columns={columns} rows={orders} total={240} manualFilter />)
    expect(document.querySelector('[data-slot="data-table-count"]')).toHaveTextContent('5 of 240 rows')
  })

  it('selects all of the shown rows only', async () => {
    const user = userEvent.setup()
    const onSelectionChange = vi.fn()
    render(
      <DataTable
        aria-label="Orders"
        columns={columns}
        rows={orders}
        searchable
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />,
    )
    await user.type(screen.getByRole('searchbox'), 'order')
    await user.click(screen.getByRole('checkbox', { name: 'Select All' }))
    expect([...(onSelectionChange.mock.lastCall?.[0] as Set<string>)]).toEqual(['o4', 'o5'])
    await user.clear(screen.getByRole('searchbox'))
    expect(screen.getAllByRole('row', { selected: true })).toHaveLength(2)
  })

  it('shows skeleton rows while loading and loads more with a button', async () => {
    const user = userEvent.setup()
    const onLoadMore = vi.fn()
    const { rerender } = render(<DataTable aria-label="Orders" columns={columns} rows={[]} isLoading />)
    expect(document.querySelector('[data-slot="data-table-frame"]')).toHaveAttribute('aria-busy', 'true')
    expect(document.querySelector('[data-slot="data-table-loading"]')).toHaveTextContent('Loading')
    rerender(<DataTable aria-label="Orders" columns={columns} rows={orders} onLoadMore={onLoadMore} />)
    await user.click(screen.getByRole('button', { name: 'Load more' }))
    expect(onLoadMore).toHaveBeenCalledTimes(1)
  })

  it('reorders from the handle’s menu, and not while sorted', async () => {
    const user = userEvent.setup()
    function Queue() {
      const [rows, setRows] = useState(orders.slice(0, 3))
      const [sort, setSort] = useState<{ column: string; direction: 'ascending' | 'descending' } | null>(null)
      return (
        <DataTable
          aria-label="Queue"
          columns={columns}
          rows={rows}
          sort={sort}
          onSortChange={(next) => setSort(next as typeof sort)}
          onReorder={(event) => setRows((list) => reorderItems(list, event))}
        />
      )
    }
    render(<Queue />)
    await user.click(screen.getByRole('button', { name: 'Drag Kadri Lepp' }))
    await user.click(screen.getByRole('menuitem', { name: 'Move down' }))
    expect(firstCells()).toEqual(['Mart Kask', 'Kadri Lepp', 'Liis Tamm'])
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Drag Kadri Lepp' }))
    await user.click(screen.getByRole('columnheader', { name: 'Customer' }))
    expect(screen.queryByRole('button', { name: /^Drag/ })).toBeNull()
  })

  it('opens the width menu when a resize handle is pressed without moving', async () => {
    const user = userEvent.setup()
    const onColumnResize = vi.fn()
    render(
      <DataTable
        aria-label="Orders"
        columns={columns}
        rows={orders}
        resizableColumns
        onColumnResize={onColumnResize}
      />,
    )
    // the handle's name is DataTable's own word, not React Aria's "Resizer"
    expect(screen.getByRole('columnheader', { name: 'Customer Width' })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Width Customer' })).toBeInTheDocument()
    const resizer = document.querySelector('[data-slot="column-resizer"]') as HTMLElement
    fireEvent.pointerDown(resizer, { clientX: 10, clientY: 10, pointerId: 1 })
    fireEvent.pointerUp(resizer, { clientX: 11, clientY: 10, pointerId: 1 })
    const menu = await screen.findByRole('menu', { name: 'Column width: Customer' })
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((m) => m.textContent),
    ).toEqual(['Narrower', 'Wider', 'Reset width'])
    await user.click(within(menu).getByRole('menuitem', { name: 'Wider' }))
    expect(onColumnResize).toHaveBeenCalled()
    expect((onColumnResize.mock.lastCall?.[0] as Map<string, unknown>).has('customer')).toBe(true)
  })

  it('keeps a scrolling header solid, its labels in the middle of their cells', () => {
    const many = Array.from(
      { length: 50 },
      (_, i) => ({ ...orders[0], id: `r${i}`, customer: `Row ${i}` }) as Order,
    )
    const { container } = render(<DataTable aria-label="Long" columns={columns} rows={many} height={480} />)
    // once the page runs, React Aria's Virtualizer draws the table as divs
    const head = container.querySelector('[role="rowgroup"]') as HTMLElement
    expect(head.tagName).toBe('DIV')
    // the header fills its sticky box on an opaque ground (the surface under the header's tint), so
    // the rows scrolling under it don't show through
    expect(head).toHaveClass('[&:is(div)]:h-full', 'sticky', 'bg-surface', 'from-surface-2', 'to-surface-2')
    expect(head).not.toHaveClass('bg-surface-2')
    // a <div> header cell centres its label, as a <th> does by itself
    for (const cell of within(container).getAllByRole('columnheader')) {
      expect(cell.tagName).toBe('DIV')
      expect(cell).toHaveClass('h-11', 'content-center')
    }
  })

  describe('on a phone, where React Aria lays out the columns', () => {
    // a narrow column: "Kuressaare" ran 25px into the next one at 390
    const narrow = [...columns.slice(0, 2), { ...columns[2]!, minWidth: 90 }]
    const widths = (container: HTMLElement) =>
      within(container)
        .getAllByRole('columnheader')
        .map((cell) => (cell.tagName === 'TH' ? cell : cell.parentElement!).style.width)

    it("gives a scrolling table's columns room for a word", () => {
      // jsdom has no layout: a 200px box, as a phone's table is after its padding
      const spies = [
        vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200),
        vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200),
        vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(480),
        vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(480),
      ]
      try {
        const { container } = render(
          <DataTable aria-label="Orders" columns={narrow} rows={orders} height={480} />,
        )
        // at least 128px each, where React Aria's own floor is 75; a column's minWidth still wins
        expect(widths(container)).toEqual(['128px', '128px', '90px'])
      } finally {
        for (const spy of spies) spy.mockRestore()
      }
    })

    it("gives a resizable table's columns the same floor", () => {
      const { container } = render(
        <DataTable aria-label="Orders" columns={narrow} rows={orders} resizableColumns />,
      )
      expect(widths(container)).toEqual(['128px', '128px', '90px'])
    })

    it('breaks a word too long for its cell, and cuts a label too long for its column', () => {
      render(<DataTable aria-label="Orders" columns={columns} rows={orders} height={480} />)
      // in a <td> a long word widens the column; where React Aria sets the width it breaks instead
      expect(screen.getAllByRole('rowheader')[0]).toHaveClass('wrap-break-word')
      expect(screen.getAllByRole('gridcell')[0]).toHaveClass('wrap-break-word')
      // the label is cut with an ellipsis beside its sort arrow, and keeps its whole name
      const header = screen.getByRole('columnheader', { name: 'Customer' })
      expect(within(header).getByText('Customer')).toHaveClass('truncate')
      expect(header.querySelector('.truncate + svg')).not.toBeNull()
    })
  })

  it('draws the first rows plainly on the server, with a sticky header', () => {
    const many = Array.from(
      { length: 400 },
      (_, i) => ({ ...orders[0], id: `r${i}`, customer: `Row ${i}` }) as Order,
    )
    const html = renderToString(<DataTable aria-label="Long" columns={columns} rows={many} height={480} />)
    expect(html.match(/<tr/g)).toHaveLength(12)
    expect(html).toContain('--table-height:480px')
    expect(html).toContain('sticky')
    expect(html).not.toMatch(/position:absolute/)
  })

  it('passes axe with search, selection, sorting and handles', async () => {
    const { container } = render(
      <div>
        <DataTable aria-label="Orders" columns={columns} rows={orders} searchable selectionMode="multiple" />
        <DataTable
          aria-label="Queue"
          columns={columns}
          rows={orders.slice(0, 2)}
          onReorder={() => {}}
          resizableColumns
        />
      </div>,
    )
    await expectNoAxeViolations(container)
  })
})
