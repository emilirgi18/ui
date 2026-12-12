import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Stat } from './Stat.js'
import { Cell, Column, Row, Table, TableBody, TableFooter, TableHeader } from './Table.js'
import { Tag, TagGroup } from './TagGroup.js'

describe('Stat', () => {
  it('shows the label, figure, change and period, with the tone apart from the direction', async () => {
    const { container } = render(
      <Stat
        label="Costs"
        value="€8,420"
        change={{ value: '−6%', direction: 'down', tone: 'good' }}
        period="vs last month"
      />,
    )
    expect(screen.getByText('€8,420')).toBeInTheDocument()
    const change = container.querySelector('[data-slot="stat-change"]')!
    expect(change).toHaveTextContent('−6%')
    expect(change).toHaveAttribute('data-direction', 'down')
    expect(change).toHaveClass('text-success')
    expect(change.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    await expectNoAxeViolations(container)
  })
})

describe('TagGroup', () => {
  function Filters() {
    const [tags, setTags] = useState([
      { id: 'paid', name: 'Paid' },
      { id: 'eur', name: 'EUR' },
      { id: 'q4', name: 'Q4' },
    ])
    return (
      <TagGroup
        label="Filters"
        items={tags}
        onRemove={(keys) => setTags((all) => all.filter((t) => !keys.has(t.id)))}
        renderEmptyState={() => 'No filters'}
      >
        {(t) => <Tag id={t.id}>{t.name}</Tag>}
      </TagGroup>
    )
  }

  it('moves with arrow keys and removes with Delete or the button', async () => {
    const user = userEvent.setup()
    render(<Filters />)
    const grid = screen.getByRole('grid', { name: 'Filters' })
    await user.tab()
    expect(within(grid).getAllByRole('row')[0]).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(within(grid).getAllByRole('row')[1]).toHaveFocus()
    await user.keyboard('{Delete}')
    expect(within(grid).queryByText('EUR')).toBeNull()
    await user.click(screen.getByRole('button', { name: /Remove.*Q4|Q4.*Remove/ }))
    expect(within(grid).queryByText('Q4')).toBeNull()
    await user.click(screen.getByRole('button', { name: /Paid/ }))
    expect(screen.getByText('No filters')).toBeInTheDocument()
  })

  it('works as filter chips and passes axe', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <TagGroup label="Status" selectionMode="multiple" defaultSelectedKeys={['open']}>
        <Tag id="open">Open</Tag>
        <Tag id="overdue">Overdue</Tag>
      </TagGroup>,
    )
    const overdue = screen.getByRole('row', { name: 'Overdue' })
    await user.click(overdue)
    expect(overdue).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('row', { name: 'Open' })).toHaveAttribute('aria-selected', 'true')
    await expectNoAxeViolations(container)
  })
})

describe('TableFooter', () => {
  it('puts a totals row under the body that stays last and does not highlight', async () => {
    const { container } = render(
      <Table aria-label="Invoices" selectionMode="multiple">
        <TableHeader>
          <Column isRowHeader>Invoice</Column>
          <Column align="end">Total</Column>
        </TableHeader>
        <TableBody>
          <Row id="a">
            <Cell>INV-1</Cell>
            <Cell align="end">€400</Cell>
          </Row>
          <Row id="b">
            <Cell>INV-2</Cell>
            <Cell align="end">€840</Cell>
          </Row>
        </TableBody>
        <TableFooter>
          <Row id="total">
            <Cell>Total</Cell>
            <Cell align="end">€1,240</Cell>
          </Row>
        </TableFooter>
      </Table>,
    )
    const tfoot = container.querySelector('tfoot[data-slot="table-footer"]')!
    expect(tfoot).not.toBeNull()
    const total = within(tfoot as HTMLElement).getByRole('row')
    expect(total).toHaveTextContent('Total€1,240')
    expect(total.className).not.toMatch(/hovered:bg-surface-2/)
    expect(container.querySelector('tbody')!.querySelectorAll('tr')).toHaveLength(2)
    await expectNoAxeViolations(container)
  })
})
