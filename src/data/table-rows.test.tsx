import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useMemo, useState } from 'react'
import type { Key, SortDescriptor } from 'react-aria-components'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { DescriptionList } from './DescriptionList.js'
import { Cell, Column, Row, RowToggle, Table, TableBody, TableHeader } from './Table.js'
import { TruncatedCell } from './TruncatedCell.js'

const orders = [
  { id: 'o1', number: '1001', total: 30 },
  { id: 'o2', number: '1002', total: 10 },
  { id: 'o3', number: '1003', total: 20 },
]

function Orders(props: {
  defaultExpandedKeys?: Key[]
  onExpandedChange?: (k: Set<Key>) => void
  onRowAction?: (k: Key) => void
  selectionMode?: 'multiple'
}) {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'number', direction: 'ascending' })
  const rows = useMemo(
    () =>
      [...orders].sort((a, b) => {
        const k = sort.column as 'number' | 'total'
        const d = a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0
        return sort.direction === 'descending' ? -d : d
      }),
    [sort],
  )
  return (
    <Table aria-label="Orders" sortDescriptor={sort} onSortChange={setSort} {...props}>
      <TableHeader>
        <Column id="number" isRowHeader allowsSorting>
          Order
        </Column>
        <Column id="total" align="end" allowsSorting>
          Total
        </Column>
      </TableHeader>
      <TableBody items={rows}>
        {(o) => (
          <Row id={o.id} detail={<p>Lines of {o.number}</p>}>
            <Cell>
              <RowToggle />
              {o.number}
            </Cell>
            <Cell align="end">{o.total}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  )
}

describe('Table detail rows', () => {
  it('opens a spanning row under its row from the toggle', async () => {
    const user = userEvent.setup()
    const onExpandedChange = vi.fn()
    const { container } = render(<Orders onExpandedChange={onExpandedChange} />)
    const grid = screen.getByRole('grid', { name: 'Orders' })
    expect(within(grid).getAllByRole('row')).toHaveLength(4)
    const toggles = screen.getAllByRole('button', { name: 'Show details' })
    expect(toggles[0]).toHaveAttribute('aria-expanded', 'false')
    expect(toggles[0]).not.toHaveAttribute('aria-controls')
    await user.click(toggles[0]!)
    expect(onExpandedChange).toHaveBeenLastCalledWith(new Set(['o1']))
    const rows = within(grid).getAllByRole('row')
    expect(rows).toHaveLength(5)
    expect(rows[2]).toHaveTextContent('Lines of 1001')
    const detail = screen.getByText('Lines of 1001')
    const cell = detail.closest('td')!
    expect(cell).toHaveAttribute('colspan', '2')
    expect(toggles[0]).toHaveAttribute('aria-expanded', 'true')
    expect(toggles[0]).toHaveAttribute('aria-controls', detail.parentElement!.id)
    await expectNoAxeViolations(container)
    await user.click(toggles[0]!)
    expect(screen.queryByText('Lines of 1001')).toBeNull()
  })

  it('keeps the detail under its row when the table sorts, and opens at first', async () => {
    const user = userEvent.setup()
    render(<Orders defaultExpandedKeys={['o2']} />)
    const rowTexts = () => screen.getAllByRole('row').map((r) => r.textContent)
    expect(rowTexts()).toEqual(['OrderTotal', '100130', '100210', 'Lines of 1002', '100320'])
    await user.click(screen.getByRole('columnheader', { name: /Total/ }))
    expect(rowTexts()).toEqual(['OrderTotal', '100210', 'Lines of 1002', '100320', '100130'])
  })

  it('reaches the toggle and the detail with the keyboard', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    await user.tab() // the first row
    await user.keyboard('{ArrowRight}') // into its first cell: the toggle
    const first = screen.getAllByRole('button', { name: 'Show details' })[0]!
    expect(first).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(first).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement?.textContent).toContain('Lines of 1001')
  })

  it('never selects or acts on a detail row', async () => {
    const user = userEvent.setup()
    const onRowAction = vi.fn()
    render(<Orders defaultExpandedKeys={['o1']} onRowAction={onRowAction} />)
    await user.click(screen.getByText('Lines of 1001'))
    expect(onRowAction).not.toHaveBeenCalled()
    await user.click(screen.getByText('1002'))
    expect(onRowAction).toHaveBeenCalledWith('o2')
  })

  it('in a selectable table the detail row is not selectable', async () => {
    const user = userEvent.setup()
    render(<Orders defaultExpandedKeys={['o1']} selectionMode="multiple" />)
    const detailRow = screen.getByText('Lines of 1001').closest('[role="row"]')!
    await user.click(screen.getByText('Lines of 1001'))
    expect(detailRow).not.toHaveAttribute('aria-selected', 'true')
  })
})

describe('TruncatedCell', () => {
  const sizes = (scroll: number, client: number) => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scroll)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(client)
  }
  afterEach(() => vi.restoreAllMocks())
  const table = (
    <Table aria-label="Notes">
      <TableHeader>
        <Column isRowHeader>Note</Column>
      </TableHeader>
      <TableBody>
        <Row id="n">
          <TruncatedCell>A long note that runs on for several lines in a narrow column.</TruncatedCell>
        </Row>
      </TableBody>
    </Table>
  )

  it('shows "Show all" only when the text overflows, and opens it in place', async () => {
    sizes(120, 48)
    const user = userEvent.setup()
    const { container } = render(table)
    const button = screen.getByRole('button', { name: 'Show all' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(container.querySelector('.line-clamp-2')).not.toBeNull()
    await expectNoAxeViolations(container)
    await user.click(button)
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true')
    expect(container.querySelector('.line-clamp-2')).toBeNull()
  })

  it('has no button when the text fits', () => {
    sizes(40, 48)
    render(table)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText(/A long note/)).toBeInTheDocument()
  })
})

describe('DescriptionList', () => {
  it('pairs terms and details in a dl', async () => {
    const { container } = render(
      <DescriptionList
        items={[
          { term: 'Plan', details: 'Team, yearly' },
          { term: 'Seats', details: '12' },
        ]}
      />,
    )
    const dl = container.querySelector('dl')!
    expect(dl.querySelectorAll('dt')).toHaveLength(2)
    expect(within(dl).getByText('Team, yearly').tagName).toBe('DD')
    await expectNoAxeViolations(container)
  })
})
